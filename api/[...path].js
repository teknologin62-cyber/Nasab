const { neon } = require('@neondatabase/serverless');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const sql = neon(process.env.DATABASE_URL);
const SECRET = process.env.JWT_SECRET;
const txt = v => (v == null ? '' : String(v)).trim() || null;

module.exports = async (req, res) => {
  const send = (code, data) => res.status(code).json(data);
  try {
    const q = req.query && req.query.path;
    const segs = Array.isArray(q) ? q : q ? [q] : new URL(req.url, 'http://x').pathname.replace(/^\/api\/?/, '').split('/').filter(Boolean);
    const route = segs[0], id = (req.query && req.query.id) || segs[1];
    const method = req.method, b = req.body || {};

    /* ---- Login (akun admin pertama dibuat otomatis dari ADMIN_USER/ADMIN_PASS) ---- */
    if (route === 'login' && method === 'POST') {
      const username = (txt(b.username) || '').toLowerCase(), password = b.password || '';
      const [{ n }] = await sql`select count(*)::int as n from users`;
      if (n === 0 && username === (process.env.ADMIN_USER || '').toLowerCase() && password === process.env.ADMIN_PASS) {
        await sql`insert into users(username,password_hash,role) values(${username},${await bcrypt.hash(password, 10)},'admin')`;
      }
      const [u] = await sql`select id,username,role,password_hash from users where username=${username}`;
      if (!u || !(await bcrypt.compare(password, u.password_hash))) return send(401, { error: 'Nama pengguna atau kata sandi salah.' });
      return send(200, { token: jwt.sign({ id: u.id }, SECRET, { expiresIn: '7d' }) });
    }

    /* ---- Semua rute lain wajib login ---- */
    let uid;
    try { uid = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), SECRET).id; }
    catch { return send(401, { error: 'Silakan login.' }); }
    const [me] = await sql`select id,username,role from users where id=${uid}`;
    if (!me) return send(401, { error: 'Akun tidak ditemukan.' });
    const admin = me.role === 'admin';

    if (route === 'me') return send(200, me);

    if (route === 'members') {
      if (method === 'GET')
        return send(200, await sql`select id::int as id,nama,pasangan,ayah,ibu,is_root from members order by id`);
      if (!admin) return send(403, { error: 'Hanya admin yang boleh mengubah data.' });
      if (method === 'DELETE') { await sql`delete from members where id=${+id}`; return send(200, { ok: true }); }
      const nama = txt(b.nama), root = !!b.is_root;
      const ayah = root ? null : txt(b.ayah), ibu = root ? null : txt(b.ibu);
      if (!nama) return send(400, { error: 'Nama lengkap wajib diisi.' });
      if (!root && !ayah && !ibu) return send(400, { error: 'Isi nama ayah atau ibu.' });
      if (method === 'POST') {
        await sql`insert into members(nama,pasangan,ayah,ibu,is_root) values(${nama},${txt(b.pasangan)},${ayah},${ibu},${root})`;
        return send(200, { ok: true });
      }
      if (method === 'PUT') {
        await sql`update members set nama=${nama},pasangan=${txt(b.pasangan)},ayah=${ayah},ibu=${ibu},is_root=${root} where id=${+id}`;
        return send(200, { ok: true });
      }
    }

    if (route === 'users') {
      if (!admin) return send(403, { error: 'Hanya admin.' });
      if (method === 'GET') return send(200, await sql`select id,username,role from users order by created_at`);
      if (method === 'POST') {
        const username = (txt(b.username) || '').toLowerCase(), password = b.password || '';
        if (!/^[a-z0-9._-]{3,}$/.test(username)) return send(400, { error: 'Nama pengguna min. 3 karakter, tanpa spasi.' });
        if (password.length < 6) return send(400, { error: 'Kata sandi minimal 6 karakter.' });
        const [dup] = await sql`select 1 as x from users where username=${username}`;
        if (dup) return send(400, { error: 'Nama pengguna sudah dipakai.' });
        await sql`insert into users(username,password_hash,role) values(${username},${await bcrypt.hash(password, 10)},'user')`;
        return send(200, { ok: true });
      }
      if (method === 'DELETE') {
        if (id === me.id) return send(400, { error: 'Tidak bisa menghapus akun sendiri.' });
        await sql`delete from users where id=${id}`;
        return send(200, { ok: true });
      }
    }
    return send(404, { error: 'Tidak ditemukan.' });
  } catch (e) {
    console.error(e);
    return send(500, { error: 'Kesalahan server: ' + (e.message || '') });
  }
};
