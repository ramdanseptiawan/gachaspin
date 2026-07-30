import rapier from '@dimforge/rapier3d-compat';

async function test() {
  await rapier.init();
  const world = new rapier.World({ x: 0, y: -9.81, z: 0 });
  
  // Now we simulate HMR or a second effect run by calling init() again!
  // BUT we need to make sure the first world ptr is high enough to be out of bounds
  // in the new instance. Let's create a bunch of objects to increase the ptr
  // or memory size in the first instance.
  for (let i = 0; i < 50000; i++) {
    world.createRigidBody(rapier.RigidBodyDesc.dynamic());
  }
  
  const world2 = new rapier.World({ x: 0, y: -9.81, z: 0 });
  const ip = world2.integrationParameters; // cache the object
  
  console.log("Re-initializing rapier...");
  await rapier.init();
  
  try {
    ip.dt = 1 / 60; // Call setter on the old object!
    console.log("Success");
  } catch (e) {
    console.log("Error:", e);
  }
}

test();
