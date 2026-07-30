import rapier from '@dimforge/rapier3d-compat';
async function test() {
  await rapier.init();
  const world = new rapier.World({ x: 0, y: -9.81, z: 0 });
  const body = world.createRigidBody(rapier.RigidBodyDesc.dynamic());
  const collider = world.createCollider(rapier.ColliderDesc.ball(1), body);
  world.removeRigidBody(body);
  collider.free();
  body.free();
  console.log("Freed!");
}
test();
