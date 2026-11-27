// Dokumentasi OpenAPI 3.0 -> tampil di http://localhost:PORT/api-docs
const json = (schema) => ({ 'application/json': { schema } });
const ref = (n) => ({ $ref: `#/components/schemas/${n}` });
const idParam = { name: 'id', in: 'path', required: true, schema: { type: 'integer' } };
const pageParams = [
  { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
  { name: 'limit', in: 'query', schema: { type: 'integer', default: 10, maximum: 100 } },
];
const auth = [{ bearerAuth: [] }];
const err = {
  400: { description: 'Input tidak valid', content: json(ref('Error')) },
  401: { description: 'Belum login / token salah', content: json(ref('Error')) },
  403: { description: 'Bukan admin', content: json(ref('Error')) },
  404: { description: 'Data tidak ditemukan', content: json(ref('Error')) },
  409: { description: 'Konflik / duplikat', content: json(ref('Error')) },
};
const ok = (desc, schema) => ({ description: desc, content: schema ? json(schema) : undefined });
const body = (props, required = []) => ({
  required: true,
  content: json({ type: 'object', required, properties: props }),
});
const str = { type: 'string' };
const int = { type: 'integer' };

const laptopForm = (required) => ({
  required: true,
  content: {
    'multipart/form-data': {
      schema: {
        type: 'object',
        required,
        properties: {
          brand_id: int, name_laptop: str, price_laptop: int, stok: int, spek: str,
          image: { type: 'string', format: 'binary', description: 'jpg/jpeg/png, maks 5MB' },
        },
      },
    },
  },
});

module.exports = {
  openapi: '3.0.3',
  info: { title: 'API Laptop', version: '1.0.0', description: 'REST API toko laptop (Express + Prisma + PostgreSQL)' },
  tags: ['Auth', 'Brand', 'Laptop', 'Cabang', 'Pelayan', 'Transaksi'].map((name) => ({ name })),
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas: {
      Error: { type: 'object', properties: { error: { type: 'object', properties: { message: str, code: str } } } },
      Meta: { type: 'object', properties: { page: int, limit: int, total: int } },
      User: { type: 'object', properties: { id_user: int, name_user: str, role: str, no_telp: str, gmail: str } },
      Brand: { type: 'object', properties: { id_brand: int, name_brand: str, create_at: str, update_at: str } },
      Laptop: {
        type: 'object',
        properties: {
          id_laptop: int, brand_id: int, name_laptop: str, price_laptop: int, stok: int,
          image: str, image_url: str, spek: str, brand: ref('Brand'), create_at: str, update_at: str,
        },
      },
      Cabang: { type: 'object', properties: { id_toko: int, alamat_toko: str } },
      Pelayan: { type: 'object', properties: { id_pelayan: int, nama_pelayan: str, alamat_pelayan: str, no_telp_pelayan: str } },
      Transaksi: {
        type: 'object',
        properties: {
          id_log_transaction: int, user_id: int, laptop_id: int, quantity: int, total_price: int,
          payment_method: str, id_pelayan: int, toko_id: int, create_at: str,
        },
      },
    },
  },
  paths: {
    '/api/auth/register': {
      post: {
        tags: ['Auth'], summary: 'Daftar (role otomatis "user")',
        requestBody: body({ name_user: str, gmail: str, password: { type: 'string', minLength: 6 }, no_telp: str }, ['name_user', 'gmail', 'password']),
        responses: { 201: ok('Berhasil', ref('User')), 400: err[400], 409: err[409] },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'], summary: 'Login (maks 5x per menit per IP)',
        requestBody: body({ gmail: str, password: str }, ['gmail', 'password']),
        responses: { 200: ok('Mengembalikan token JWT + user'), 401: err[401], 429: { description: 'Terlalu banyak percobaan' } },
      },
    },
    '/api/profile': {
      get: { tags: ['Auth'], summary: 'Profil saya', security: auth, responses: { 200: ok('OK', ref('User')), 401: err[401] } },
      put: {
        tags: ['Auth'], summary: 'Ubah profil', security: auth,
        requestBody: body({ name_user: str, gmail: str, no_telp: str }, ['name_user', 'gmail']),
        responses: { 200: ok('OK'), 400: err[400], 401: err[401], 409: err[409] },
      },
    },
    '/api/profile/password': {
      put: {
        tags: ['Auth'], summary: 'Ganti password', security: auth,
        requestBody: body({ password_lama: str, password_baru: str }, ['password_lama', 'password_baru']),
        responses: { 200: ok('OK'), 400: err[400], 401: err[401] },
      },
    },

    '/api/brands': {
      get: { tags: ['Brand'], summary: 'Daftar brand', parameters: [...pageParams, { name: 'q', in: 'query', schema: str }], responses: { 200: ok('OK') } },
      post: { tags: ['Brand'], summary: 'Tambah brand (admin)', security: auth, requestBody: body({ name_brand: str }, ['name_brand']), responses: { 201: ok('OK', ref('Brand')), 400: err[400], 401: err[401], 403: err[403], 409: err[409] } },
    },
    '/api/brands/{id}': {
      get: { tags: ['Brand'], summary: 'Detail brand', parameters: [idParam], responses: { 200: ok('OK', ref('Brand')), 404: err[404] } },
      put: { tags: ['Brand'], summary: 'Ubah brand (admin)', security: auth, parameters: [idParam], requestBody: body({ name_brand: str }, ['name_brand']), responses: { 200: ok('OK', ref('Brand')), 403: err[403], 404: err[404], 409: err[409] } },
      delete: { tags: ['Brand'], summary: 'Hapus brand (admin, gagal jika masih punya laptop)', security: auth, parameters: [idParam], responses: { 200: ok('OK'), 403: err[403], 404: err[404], 409: err[409] } },
    },

    '/api/laptops': {
      get: {
        tags: ['Laptop'], summary: 'Daftar laptop + filter',
        parameters: [
          ...pageParams,
          { name: 'q', in: 'query', schema: str, description: 'cari nama laptop' },
          { name: 'brand_id', in: 'query', schema: int },
          { name: 'min_price', in: 'query', schema: int },
          { name: 'max_price', in: 'query', schema: int },
          { name: 'sort', in: 'query', schema: { type: 'string', enum: ['id_laptop', 'name_laptop', 'price_laptop', 'stok', 'create_at'] } },
          { name: 'order', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'] } },
        ],
        responses: { 200: ok('OK') },
      },
      post: { tags: ['Laptop'], summary: 'Tambah laptop (admin)', security: auth, requestBody: laptopForm(['brand_id', 'name_laptop', 'price_laptop', 'stok']), responses: { 201: ok('OK', ref('Laptop')), 400: err[400], 403: err[403], 404: err[404] } },
    },
    '/api/laptops/{id}': {
      get: { tags: ['Laptop'], summary: 'Detail laptop', parameters: [idParam], responses: { 200: ok('OK', ref('Laptop')), 404: err[404] } },
      put: { tags: ['Laptop'], summary: 'Ubah laptop (admin, parsial: kirim field yang berubah saja)', security: auth, parameters: [idParam], requestBody: laptopForm([]), responses: { 200: ok('OK', ref('Laptop')), 400: err[400], 403: err[403], 404: err[404] } },
      delete: { tags: ['Laptop'], summary: 'Hapus laptop (admin, gagal jika sudah ada di transaksi)', security: auth, parameters: [idParam], responses: { 200: ok('OK'), 403: err[403], 404: err[404], 409: err[409] } },
    },

    '/api/cabang': {
      get: { tags: ['Cabang'], summary: 'Daftar cabang', parameters: pageParams, responses: { 200: ok('OK') } },
      post: { tags: ['Cabang'], summary: 'Tambah cabang (admin)', security: auth, requestBody: body({ alamat_toko: str }, ['alamat_toko']), responses: { 201: ok('OK', ref('Cabang')), 400: err[400], 403: err[403] } },
    },
    '/api/cabang/{id}': {
      get: { tags: ['Cabang'], summary: 'Detail cabang', parameters: [idParam], responses: { 200: ok('OK', ref('Cabang')), 404: err[404] } },
      put: { tags: ['Cabang'], summary: 'Ubah cabang (admin)', security: auth, parameters: [idParam], requestBody: body({ alamat_toko: str }, ['alamat_toko']), responses: { 200: ok('OK', ref('Cabang')), 403: err[403], 404: err[404] } },
      delete: { tags: ['Cabang'], summary: 'Hapus cabang (admin)', security: auth, parameters: [idParam], responses: { 200: ok('OK'), 403: err[403], 404: err[404], 409: err[409] } },
    },

    '/api/pelayan': {
      get: { tags: ['Pelayan'], summary: 'Daftar pelayan (admin)', security: auth, parameters: [...pageParams, { name: 'q', in: 'query', schema: str }], responses: { 200: ok('OK'), 403: err[403] } },
      post: { tags: ['Pelayan'], summary: 'Tambah pelayan (admin)', security: auth, requestBody: body({ nama_pelayan: str, alamat_pelayan: str, no_telp_pelayan: str }, ['nama_pelayan']), responses: { 201: ok('OK', ref('Pelayan')), 400: err[400], 403: err[403] } },
    },
    '/api/pelayan/{id}': {
      get: { tags: ['Pelayan'], summary: 'Detail pelayan (admin)', security: auth, parameters: [idParam], responses: { 200: ok('OK', ref('Pelayan')), 403: err[403], 404: err[404] } },
      put: { tags: ['Pelayan'], summary: 'Ubah pelayan (admin)', security: auth, parameters: [idParam], requestBody: body({ nama_pelayan: str, alamat_pelayan: str, no_telp_pelayan: str }, ['nama_pelayan']), responses: { 200: ok('OK', ref('Pelayan')), 403: err[403], 404: err[404] } },
      delete: { tags: ['Pelayan'], summary: 'Hapus pelayan (admin)', security: auth, parameters: [idParam], responses: { 200: ok('OK'), 403: err[403], 404: err[404], 409: err[409] } },
    },

    '/api/transactions': {
      post: {
        tags: ['Transaksi'], summary: 'Beli laptop (stok otomatis berkurang, total dihitung server)', security: auth,
        requestBody: body(
          { laptop_id: int, quantity: { type: 'integer', minimum: 1 }, payment_method: { type: 'string', enum: ['cash', 'transfer', 'debit', 'credit', 'qris', 'ewallet'] }, id_pelayan: int, toko_id: int },
          ['laptop_id', 'quantity', 'payment_method', 'id_pelayan', 'toko_id'],
        ),
        responses: { 201: ok('OK', ref('Transaksi')), 400: err[400], 401: err[401], 404: err[404] },
      },
      get: {
        tags: ['Transaksi'], summary: 'Riwayat transaksi (admin: semua, user: miliknya)', security: auth,
        parameters: [...pageParams, { name: 'user_id', in: 'query', schema: int, description: 'admin saja' }, { name: 'toko_id', in: 'query', schema: int, description: 'admin saja' }, { name: 'laptop_id', in: 'query', schema: int, description: 'admin saja' }],
        responses: { 200: ok('OK'), 401: err[401] },
      },
    },
    '/api/transactions/{id}': {
      get: { tags: ['Transaksi'], summary: 'Detail transaksi', security: auth, parameters: [idParam], responses: { 200: ok('OK', ref('Transaksi')), 403: err[403], 404: err[404] } },
    },
  },
};
