import rapier from '@dimforge/rapier3d-compat';

async function test() {
  await rapier.init();
  const world = new rapier.World({ x: 0, y: -9.81, z: 0 });
  const desc = rapier.RigidBodyDesc.dynamic().setRotation({ x: NaN, y: NaN, z: NaN, w: NaN });
  const body = world.createRigidBody(desc);
  world.createCollider(rapier.ColliderDesc.ball(1), body);
  
  try {
    world.timestep = 1 / 60;
    world.step();
    console.log("Success");
  } catch (e) {
    console.log("Error:", e);
  }
}

test();
