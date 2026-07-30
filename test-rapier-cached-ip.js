import rapier from '@dimforge/rapier3d-compat';

async function test() {
  await rapier.init();
  const world = new rapier.World({ x: 0, y: -9.81, z: 0 });
  const ip = world.integrationParameters; // cache the object!
  world.free(); // sets world.integrationParameters to undefined, BUT we have a cached reference!
  
  try {
    ip.dt = 1 / 60; // Call setter on the cached object!
    console.log("Success");
  } catch (e) {
    console.log("Error:", e);
  }
}

test();
