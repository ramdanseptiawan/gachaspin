import rapier from '@dimforge/rapier3d-compat';

async function test() {
  await rapier.init();
  const world = new rapier.World({ x: 0, y: -9.81, z: 0 });
  
  // Cache the dt setter by reading integrationParameters?
  // Actually timestep setter might recreate the view, or it might not.
  // Let's create a lot of bodies to force memory growth
  for (let i = 0; i < 500000; i++) {
    const body = world.createRigidBody(rapier.RigidBodyDesc.dynamic());
    // Not removing them, so memory GROWS
  }
  
  try {
    world.timestep = 1 / 60;
    world.step();
    console.log("Success");
  } catch (e) {
    console.log("Error:", e);
  }
}

test();
