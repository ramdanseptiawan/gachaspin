import rapier from '@dimforge/rapier3d-compat';

async function test() {
  await rapier.init();
  const world = new rapier.World({ x: 0, y: -9.81, z: 0 });
  const ip = world.integrationParameters;
  ip.raw.__wbg_ptr = 0; // Force the pointer to be 0!
  
  try {
    ip.dt = 1 / 60;
    console.log("Success");
  } catch (e) {
    console.log("Error:", e);
  }
}

test();
