export type GL = WebGL2RenderingContext;

export function assertGLContextStatus(gl: GL) {
  if (gl.isContextLost()) {
    throw new Error('WebGL2 context lost. Recreate resources after restoration.');
  }
}

export class Resources {
  private releases: Array<() => void> | null = [];

  constructor(private readonly context: GL) {
    assertGLContextStatus(context);
  }

  check(gl: GL) {
    if (!this.releases) {
      throw new Error('WebGL2 resource is disposed');
    }

    if (gl !== this.context) {
      throw new Error('Resource belongs to a different WebGL2 context');
    }

    assertGLContextStatus(gl);
  }

  initialize<T>(create: () => T) {
    try {
      return create();
    } catch (error) {
      this.dispose();
      throw error;
    }
  }

  own<T>(resource: T | null, release: (resource: T) => void) {
    if (resource === null) {
      throw new Error('WebGL2 allocation failed');
    }

    this.releases?.push(() => release(resource));
    return resource;
  }

  dispose() {
    if (!this.releases) {
      return;
    }

    for (const release of this.releases.reverse()) {
      release();
    }

    this.releases = null;
  }
}
