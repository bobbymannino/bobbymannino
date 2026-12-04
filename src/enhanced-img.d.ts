// @sveltejs/enhanced-img only types a bare `?enhanced` import; also cover it with a width directive
declare module "*?enhanced&w=640" {
  import type { Picture } from "@sveltejs/enhanced-img";

  const value: Picture;
  export default value;
}
