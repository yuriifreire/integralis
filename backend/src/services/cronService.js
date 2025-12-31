const cron = require('node-cron');
const { atualizarMensalidadesAtrasadas } = require('./mensalidadeService');

/**
 * Start all cron jobs
 */
const startCronJobs = () => {
    // Run daily at 00:05 to check for overdue mensalidades
    cron.schedule('5 0 * * *', async () => {
        console.log('🕐 Running daily cron job: Checking overdue mensalidades...');
        try {
            await atualizarMensalidadesAtrasadas();
        } catch (error) {
            console.error('Error in cron job:', error);
        }
    });

    console.log('✅ Cron jobs scheduled');
};

module.exports = { startCronJobs };
