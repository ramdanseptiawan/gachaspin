import rapier from '@dimforge/rapier3d-compat';

async function test() {
  await rapier.init();
  const world = new rapier.World({ x: 0, y: -9.81, z: 0 });
  
  for (let i = 0; i < 50000; i++) {
    const body = world.createRigidBody(rapier.RigidBodyDesc.dynamic());
    const coll = world.createCollider(rapier.ColliderDesc.ball(1), body);
    world.removeRigidBody(body);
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
