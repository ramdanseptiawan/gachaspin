import rapier from '@dimforge/rapier3d-compat';

async function test() {
  const p1 = rapier.init();
  const p2 = rapier.init();
  await Promise.all([p1, p2]);
  
  const world = new rapier.World({ x: 0, y: -9.81, z: 0 });
  
  // now call init again
  await rapier.init();
  
  try {
    world.timestep = 1 / 60;
    world.step();
    console.log("Success");
  } catch (e) {
    console.log("Error:", e);
  }
}

test();
