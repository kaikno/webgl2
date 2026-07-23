export type GL = WebGL2RenderingContext;

export function assertGLContextStatus(gl: GL) {
  if (gl.isContextLost()) {
    throw new Error('WebGL2 context lost. Recreate resources after restoration.');
  }
}

export class Resources {
  private releaseCallbacks: Array<() => void> | null = [];

  constructor(private readonly context: GL) {
    assertGLContextStatus(context);
  }

  assertUsable(gl: GL) {
    if (!this.releaseCallbacks) {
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

  track<T>(resource: T | null, release: (resource: T) => void) {
    if (resource === null) {
      throw new Error('WebGL2 allocation failed');
    }

    this.releaseCallbacks?.push(() => release(resource));
    return resource;
  }

  dispose() {
    if (!this.releaseCallbacks) {
      return;
    }

    for (const release of this.releaseCallbacks.reverse()) {
      release();
    }

    this.releaseCallbacks = null;
  }
}
