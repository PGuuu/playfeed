const assert = require('node:assert/strict');
const { test } = require('node:test');

const libPath = require.resolve('../api/_lib');
const lib = require(libPath);

function withWishes(supabaseRest) {
  require.cache[libPath].exports = { ...lib, supabaseRest };
  const wishesPath = require.resolve('../api/_wishes');
  delete require.cache[wishesPath];
  try {
    return require(wishesPath);
  } finally {
    require.cache[libPath].exports = lib;
  }
}

test('listing wishes hides historical member names and keeps guest nicknames', async () => {
  const history = [
    { id: 2, display_name: 'old-email-prefix', body: 'Member wish', is_member: true },
    { id: 1, display_name: 'Guest nickname', body: 'Guest wish', is_member: false },
  ];
  const wishes = withWishes(async (table) => {
    assert.equal(table, 'playfeed_wishes');
    return { ok: true, data: history };
  });

  const { posts } = await wishes.list();
  assert.deepEqual(posts, [{ ...history[0], display_name: 'FanGame 會員' }, history[1]]);
  assert.equal(history[0].display_name, 'old-email-prefix');
});

test('creating wishes uses the generic member label and keeps an optional guest nickname', async () => {
  const writes = [];
  const wishes = withWishes(async (table, request) => {
    assert.equal(table, 'playfeed_wishes');
    assert.equal(request.method, 'POST');
    writes.push(request.body);
    return { ok: true, data: [{ ...request.body, id: writes.length }] };
  });

  const member = await wishes.post({ body: 'Member wish', name: 'Ignored nickname' }, { email: 'private@example.test' });
  const guest = await wishes.post({ body: 'Guest wish', name: 'Guest nickname' }, null);
  assert.deepEqual(writes, [
    { body: 'Member wish', display_name: 'FanGame 會員', is_member: true },
    { body: 'Guest wish', display_name: 'Guest nickname', is_member: false },
  ]);
  assert.equal(member.post.display_name, 'FanGame 會員');
  assert.equal(guest.post.display_name, 'Guest nickname');
});
