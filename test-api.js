import api from './src/services/api.js';

async function test() {
    try {
        const res = await api.get('/categories');
        console.log('Categories:', res);
    } catch (e) {
        console.error('Error:', e);
    }
}

test();
