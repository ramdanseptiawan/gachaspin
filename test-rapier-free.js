import rapier from '@dimforge/rapier3d-compat';

async function test() {
  await rapier.init();
  const world = new rapier.World({ x: 0, y: -9.81, z: 0 });
  world.free();
  
  try {
    world.timestep = 1 / 60;
    console.log("Success");
  } catch (e) {
    console.log("Error:", e);
  }
}

test();
