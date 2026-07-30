import rapier from '@dimforge/rapier3d-compat';

async function test() {
  await rapier.init();
  const world = new rapier.World({ x: 0, y: -9.81, z: 0 });
  
  let bodies = [];
  for (let i = 0; i < 10; i++) {
    bodies.push(world.createRigidBody(rapier.RigidBodyDesc.dynamic()));
  }
  
  try {
    for (let loop = 0; loop < 1000; loop++) {
      bodies.forEach(b => world.removeRigidBody(b));
      bodies = [];
      for (let i = 0; i < 10; i++) {
        bodies.push(world.createRigidBody(rapier.RigidBodyDesc.dynamic()));
      }
      world.timestep = 1 / 60;
      world.step();
    }
    console.log("Success");
  } catch (e) {
    console.log("Error:", e);
  }
}

test();
