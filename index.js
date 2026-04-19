// 1. IMPORTAR LIBRERÍAS
const express = require('express');
const consul = new (require('consul'))({
    host: '127.0.0.1',
    port: 8500
});

// 2. CONFIGURACIÓN DINÁMICA
const PORT = parseInt(process.argv[2]) || 3000;
const SERVICE_ID = 'm' + PORT;
const SERVICE_NAME = 'microservicio101';
const HOST = '192.168.18.77'; 

const app = express();

// 3. RUTA DE SALUD
app.get('/health', (req, res) => {
    res.status(200).send("Ok.");
});

// 4. RUTA PRINCIPAL
app.get('/', (req, res) => {
    consul.agent.service.list()
        .then(result => {
            let html = `<h1>Instancia '${SERVICE_ID}' del servicio '${SERVICE_NAME}'</h1>`;
            html += "<h2>Listado de servicios registrados en Consul:</h2>";
            html += `<pre>${JSON.stringify(result, null, 2)}</pre>`;
            res.send(html);
        })
        .catch(err => {
            console.error('Error al obtener servicios:', err);
            res.status(500).send('Error interno del servidor');
        });
});

// 5. ARRANCAR EL SERVIDOR Y REGISTRAR EN CONSUL
app.listen(PORT, () => {
    console.log(`Sistema armado en http://${HOST}:${PORT}!`);
    
    const registro = {
        id: SERVICE_ID,
        name: SERVICE_NAME,
        address: HOST,
        port: PORT,
        check: {
            http: `http://${HOST}:${PORT}/health`,
            interval: '5s',
            timeout: '5s',
            // Si el servicio falla por más de 1 minuto, se elimina de Consul
            deregistercriticalserviceafter: '1m' 
        }
    };

    consul.agent.service.register(registro)
        .then(() => console.log(`Instancia ${SERVICE_ID} registrada correctamente en Consul`))
        .catch(err => console.error('Error al registrar en Consul:', err));
});