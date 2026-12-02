
const { supabase } = require('./supabase');

async function testConnection() {
    const { data, error } = await supabase
        .from('athletes')
        .select('*')
        .limit(1);

    if (error) {
        console.error('Connection failed:', error.message);
    } else {
        console.log('SUCCESS! Supabase database is connected.');
        console.log('Athletes data:', data);
    }
}

testConnection();
