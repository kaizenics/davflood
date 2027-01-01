import { ESRI_IMAGERY } from "@davflood/hazard/style";
import { hazardColorFor } from "@davflood/hazard/tiers";
import earcut from "earcut";
import * as maplibregl from "maplibre-gl";

/**
 * Satellite buildings wearing their own roofs.
 *
 * MapLibre can only paint an extrusion one colour, so this draws them itself
 * and lays the same aerial photo over each roof. Nobody publishes photos of
 * the walls: those take the roof's colour, with plain floor lines on anything
 * tall, and are a guess.
 */
export const PHOTO_BUILDINGS_LAYER = "photo-buildings";

const TILE = 256;
const MAX_IMAGERY_ZOOM = 19;
/** Walls start below ground so a slope never shows a gap under them. */
const SINK_M = 4;
/** x y z, photo point x y, metres along and up the wall, tint rgba, shade */
const STRIDE = 7 * 4 + 4 + 4;

const VERTEX = `#version 300 es
uniform mat4 u_matrix;
uniform vec3 u_near, u_far;
in vec3 a_pos; in vec2 a_photo; in vec2 a_wall; in vec4 a_tint; in float a_shade;
out vec2 v_near, v_far, v_wall; out vec4 v_tint; out float v_shade;
void main() {
  gl_Position = u_matrix * vec4(a_pos, 1.0);
  v_near = (a_photo - u_near.xy) * u_near.z;
  v_far = (a_photo - u_far.xy) * u_far.z;
  v_wall = a_wall; v_tint = a_tint; v_shade = a_shade;
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D u_nearPhoto, u_farPhoto;
uniform float u_tinted;
in vec2 v_near, v_far, v_wall; in vec4 v_tint; in float v_shade;
out vec4 color;
bool within(vec2 p) { return all(greaterThan(p, vec2(0.0))) && all(lessThan(p, vec2(1.0))); }
void main() {
  bool roof = v_wall.y < 0.0;
  // blurred on the walls, which want the roof's colour and not its picture
  float blur = roof ? 0.0 : 4.0;
  vec4 near = texture(u_nearPhoto, v_near, blur);
  vec4 far = texture(u_farPhoto, v_far, blur);
  vec3 c = vec3(0.6);
  if (within(v_far) && far.a > 0.9) c = far.rgb;
  if (within(v_near) && near.a > 0.9) c = near.rgb;
  if (!roof) {
    // most walls here are pale concrete, whatever the roof is
    c = mix(c, vec3(0.74, 0.72, 0.68), 0.55);
    float floors = smoothstep(0.35, 0.4, fract(v_wall.y / 3.3)) * smoothstep(0.85, 0.8, fract(v_wall.y / 3.3));
    float bays = smoothstep(0.12, 0.17, fract(v_wall.x / 3.0)) * smoothstep(0.88, 0.83, fract(v_wall.x / 3.0));
    // fades out where the lines would be finer than a pixel
    float detail = 1.0 - smoothstep(0.3, 1.0, max(fwidth(v_wall.x), fwidth(v_wall.y)));
    c *= 1.0 - 0.4 * floors * bays * detail;
  }
  c = mix(c, v_tint.rgb, v_tint.a * u_tinted);
  color = vec4(c * v_shade, 1.0);
}`;

/** A square of imagery stitched into one texture, in tile coordinates. */
type Photo = { texture: WebGLTexture; x: number; y: number; size: number };

export class PhotoBuildings implements maplibregl.CustomLayerInterface {
  readonly id = PHOTO_BUILDINGS_LAYER;
  readonly type = "custom" as const;
  readonly renderingMode = "3d" as const;
  tinted = true;

  private map: maplibregl.Map | null = null;
  private gl: WebGL2RenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private vao: WebGLVertexArrayObject | null = null;
  private vertices: WebGLBuffer | null = null;
  private indices: WebGLBuffer | null = null;
  private count = 0;
  /** float32 is metres coarse across a whole-world coordinate, so draw near zero */
  private origin: [number, number] = [0, 0];
  private photos: { near: Photo | null; far: Photo | null } = { near: null, far: null };
  private wanted = { near: "", far: "" };

  onAdd(map: maplibregl.Map, context: WebGLRenderingContext | WebGL2RenderingContext) {
    const gl = context as WebGL2RenderingContext;
    this.map = map;
    this.gl = gl;

    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(`photo buildings: ${gl.getProgramInfoLog(program) ?? "link failed"}`);
    }
    this.program = program;
    this.vertices = gl.createBuffer();
    this.indices = gl.createBuffer();
    this.vao = gl.createVertexArray();

    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertices);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indices);
    const attribute = (name: string, size: number, type: number, offset: number) => {
      const at = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, size, type, type === gl.UNSIGNED_BYTE, STRIDE, offset);
    };
    attribute("a_pos", 3, gl.FLOAT, 0);
    attribute("a_photo", 2, gl.FLOAT, 12);
    attribute("a_wall", 2, gl.FLOAT, 20);
    attribute("a_tint", 4, gl.UNSIGNED_BYTE, 28);
    attribute("a_shade", 1, gl.UNSIGNED_BYTE, 32);
    gl.bindVertexArray(null);
  }

  onRemove() {
    const gl = this.gl;
    if (gl) {
      for (const photo of Object.values(this.photos)) if (photo) gl.deleteTexture(photo.texture);
      gl.deleteBuffer(this.vertices);
      gl.deleteBuffer(this.indices);
      gl.deleteVertexArray(this.vao);
      gl.deleteProgram(this.program);
    }
    this.gl = null;
    this.map = null;
  }

  /** Takes the features trackBuildings makes. */
  setBuildings(features: GeoJSON.Feature[]) {
    const { gl, map } = this;
    if (!gl || !map) return;

    const center = maplibregl.MercatorCoordinate.fromLngLat(map.getCenter());
    this.origin = [center.x, center.y];
    const metre = center.meterInMercatorCoordinateUnits();
    const ramp = hazardColorFor("dark");

    let corners = 0;
    for (const f of features) {
      for (const ring of (f.geometry as GeoJSON.Polygon).coordinates) corners += ring.length;
    }
    // each corner: one on the roof, two at each end of its wall
    const buffer = new ArrayBuffer(corners * 5 * STRIDE);
    const view = new DataView(buffer);
    const index: number[] = [];
    let n = 0;
    const put = (
      x: number, y: number, z: number, px: number, py: number,
      along: number, up: number, tint: number[], shade: number,
    ) => {
      const at = n * STRIDE;
      [x, y, z, px, py, along, up].forEach((v, i) => view.setFloat32(at + i * 4, v, true));
      tint.forEach((v, i) => view.setUint8(at + 28 + i, v));
      view.setUint8(at + 32, shade * 255);
      return n++;
    };

    for (const f of features) {
      const { lng, lat, height, hazard } = f.properties as {
        lng: number; lat: number; height: number; hazard: string;
      };
      const ground = map.queryTerrainElevation([lng, lat]) ?? 0;
      const top = (ground + height) * metre;
      const bottom = (ground - SINK_M) * metre;
      const mid = this.local(lng, lat);
      const hex = hazard in ramp ? ramp[hazard as keyof typeof ramp] : null;
      // strong enough that a red roof on dry ground is not mistaken for flood
      const tint = hex
        ? [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)).concat(165)
        : [0, 0, 0, 0];

      const flat: number[] = [];
      const holes: number[] = [];
      const first = n;
      for (const ring of (f.geometry as GeoJSON.Polygon).coordinates) {
        if (flat.length) holes.push(flat.length / 2);
        for (const p of ring) {
          const [x, y] = this.local(p[0] ?? 0, p[1] ?? 0);
          flat.push(x, y);
          put(x, y, top, x, y, 0, -1, tint, 1);
        }
      }
      for (const i of earcut(flat, holes)) index.push(first + i);

      let start = 0;
      for (const end of [...holes, flat.length / 2]) {
        for (let i = start; i < end - 1; i++) {
          const ax = flat[i * 2]!;
          const ay = flat[i * 2 + 1]!;
          const bx = flat[i * 2 + 2]!;
          const by = flat[i * 2 + 3]!;
          const long = Math.hypot(bx - ax, by - ay) / metre;
          // lit from the north-west, like the hillshade
          const facing = Math.abs(Math.atan2(by - ay, bx - ax) / Math.PI);
          const shade = 0.68 + 0.26 * Math.abs(facing * 2 - 1);
          // the photo is read a little way in from the edge, where it is roof
          const inX = (x: number) => x + (mid[0] - x) * 0.3;
          const inY = (y: number) => y + (mid[1] - y) * 0.3;
          const wallTop = height > 7 ? height : 0;
          const a = put(ax, ay, top, inX(ax), inY(ay), 0, wallTop, tint, shade);
          const b = put(bx, by, top, inX(bx), inY(by), long, wallTop, tint, shade);
          const c = put(ax, ay, bottom, inX(ax), inY(ay), 0, 0, tint, shade * 0.85);
          const d = put(bx, by, bottom, inX(bx), inY(by), long, 0, tint, shade * 0.85);
          index.push(a, b, c, b, d, c);
        }
        start = end;
      }
    }

    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertices);
    gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(buffer, 0, n * STRIDE), gl.STATIC_DRAW);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(index), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    this.count = index.length;

    /* Sharp imagery around the middle of the screen, coarse beyond it. The
       sharp tiles are the ones the map has already fetched for the ground. */
    const zoom = Math.min(MAX_IMAGERY_ZOOM, Math.round(map.getZoom()) + 1);
    void this.stitch("near", zoom, map.getContainer().clientWidth < 700 ? 8 : 12);
    void this.stitch("far", zoom - 3, 6);
    map.triggerRepaint();
  }

  render(
    gl: WebGLRenderingContext | WebGL2RenderingContext,
    args: maplibregl.CustomRenderMethodInput,
  ) {
    const { near, far } = this.photos;
    const gl2 = gl as WebGL2RenderingContext;
    if (!this.program || !this.count || !far) return;

    // shift the world matrix to the local origin in full precision
    const m = Array.from(args.defaultProjectionData.mainMatrix);
    const [ox, oy] = this.origin;
    for (let i = 0; i < 4; i++) m[12 + i]! += m[i]! * ox + m[4 + i]! * oy;

    gl2.useProgram(this.program);
    const at = (name: string) => gl2.getUniformLocation(this.program!, name);
    gl2.uniformMatrix4fv(at("u_matrix"), false, m);
    gl2.uniform1f(at("u_tinted"), this.tinted ? 1 : 0);
    [near ?? far, far].forEach((photo, unit) => {
      gl2.activeTexture(gl2.TEXTURE0 + unit);
      gl2.bindTexture(gl2.TEXTURE_2D, photo.texture);
      gl2.uniform1i(at(unit ? "u_farPhoto" : "u_nearPhoto"), unit);
      gl2.uniform3f(at(unit ? "u_far" : "u_near"), photo.x - ox, photo.y - oy, 1 / photo.size);
    });
    gl2.enable(gl2.DEPTH_TEST);
    gl2.depthMask(true);
    gl2.disable(gl2.CULL_FACE);
    gl2.disable(gl2.BLEND);
    gl2.bindVertexArray(this.vao);
    gl2.drawElements(gl2.TRIANGLES, this.count, gl2.UNSIGNED_INT, 0);
    gl2.bindVertexArray(null);
  }

  private local(lng: number, lat: number): [number, number] {
    const c = maplibregl.MercatorCoordinate.fromLngLat([lng, lat]);
    return [c.x - this.origin[0], c.y - this.origin[1]];
  }

  private async stitch(slot: "near" | "far", z: number, across: number) {
    const world = 2 ** z;
    // snapped, so a small pan keeps the texture it has
    const snap = (v: number) => Math.round((v * world - across / 2) / 2) * 2;
    const x0 = snap(this.origin[0]);
    const y0 = snap(this.origin[1]);
    const key = `${z}/${x0}/${y0}`;
    if (this.wanted[slot] === key) return;
    this.wanted[slot] = key;

    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = across * TILE;
    const draw = canvas.getContext("2d");
    if (!draw) return;
    await Promise.allSettled(
      Array.from({ length: across * across }, async (_, i) => {
        const dx = i % across;
        const dy = Math.floor(i / across);
        const image = new Image();
        image.crossOrigin = "anonymous";
        image.src = ESRI_IMAGERY.replace("{z}", `${z}`)
          .replace("{x}", `${x0 + dx}`)
          .replace("{y}", `${y0 + dy}`);
        await image.decode();
        draw.drawImage(image, dx * TILE, dy * TILE);
      }),
    );

    const gl = this.gl;
    // the camera moved on, or the basemap did, while these were loading
    if (!gl || this.wanted[slot] !== key) return;
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    // MapLibre leaves these set however its last upload needed them
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const old = this.photos[slot];
    if (old) gl.deleteTexture(old.texture);
    this.photos[slot] = { texture, x: x0 / world, y: y0 / world, size: across / world };
    this.map?.triggerRepaint();
  }
}
