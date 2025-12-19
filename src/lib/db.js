import { Pool } from 'pg';

let pool;

if (process.env.NODE_ENV === 'production') {
    pool = new Pool({
        connectionString: process.env.DATABASE_URL,
    });
} else {
    // In development mode, use a global variable so that the value
    // is preserved across module reloads caused by HMR (Hot Module Replacement).
    if (!global.pool) {
        global.pool = new Pool({
            connectionString: process.env.DATABASE_URL,
        });
    }
    pool = global.pool;
}

export default pool;
