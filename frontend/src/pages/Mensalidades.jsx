import { useState, useEffect } from 'react';
import { Plus, Search, DollarSign, Calendar } from 'lucide-react';
import api from '../lib/api';
import { formatCurrency, formatDate, getStatusColor, getStatusLabel } from '../lib/utils';
import Modal from '../components/Modal';

export default function Mensalidades() {
    const [mensalidades, setMensalidades] = useState([]);
    const [alunos, setAlunos] = useState([]);
    const [planos, setPlanos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('all');

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState('create'); // 'create' or 'payment'
    const [selectedMensalidade, setSelectedMensalidade] = useState(null);
    const [formData, setFormData] = useState({});

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [mensalidadesRes, alunosRes, planosRes] = await Promise.all([
                api.get('/api/mensalidades'),
                api.get('/api/alunos'),
                api.get('/api/planos')
            ]);
            setMensalidades(mensalidadesRes.data.mensalidades || []);
            setAlunos(alunosRes.data.alunos || []);
            setPlanos(planosRes.data.planos || []);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchMensalidades = async () => {
        try {
            const response = await api.get('/api/mensalidades');
            setMensalidades(response.data.mensalidades || []);
        } catch (error) {
            console.error('Error fetching mensalidades:', error);
        }
    };

    const handleOpenCreateModal = () => {
        setModalMode('create');
        setFormData({
            aluno_id: '',
            plano_id: '',
            valor: '',
            vencimento: new Date().toISOString().split('T')[0]
        });
        setIsModalOpen(true);
    };

    const handleOpenPaymentModal = (mensalidade) => {
        setModalMode('payment');
        setSelectedMensalidade(mensalidade);
        setFormData({
            metodo: 'pix',
            valor: mensalidade.valor,
            observacoes: '',
            mensalidade_id: mensalidade.id
        });
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedMensalidade(null);
        setFormData({});
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (modalMode === 'create') {
                await api.post('/api/mensalidades', formData);
                alert('Mensalidade criada com sucesso!');
            } else if (modalMode === 'payment') {
                await api.post('/api/pagamentos/registrar', {
                    ...formData,
                    mensalidade_id: selectedMensalidade.id
                });
                alert('Pagamento registrado com sucesso!');
            }
            fetchMensalidades();
            handleCloseModal();
        } catch (error) {
            console.error('Error processing request:', error);
            alert('Erro ao processar: ' + (error.response?.data?.error?.message || error.message));
        }
    };

    // Auto-fill value when plan is selected in create mode
    const handlePlanoChange = (e) => {
        const planoId = e.target.value;
        const plano = planos.find(p => p.id === parseInt(planoId));
        setFormData({
            ...formData,
            plano_id: planoId,
            valor: plano ? plano.valor : ''
        });
    };

    const filteredMensalidades = mensalidades.filter((m) =>
        statusFilter === 'all' ? true : m.status === statusFilter
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Mensalidades</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">Gerenciar cobranças mensais</p>
                </div>
                <button
                    onClick={handleOpenCreateModal}
                    className="flex items-center space-x-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
                >
                    <Plus className="w-4 h-4" />
                    <span>Nova Mensalidade</span>
                </button>
            </div>

            {/* Filters */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-700">
                <div className="flex flex-wrap gap-2">
                    <button
                        onClick={() => setStatusFilter('all')}
                        className={`px-4 py-2 rounded-lg transition-colors ${statusFilter === 'all'
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                            }`}
                    >
                        Todas
                    </button>
                    <button
                        onClick={() => setStatusFilter('pendente')}
                        className={`px-4 py-2 rounded-lg transition-colors ${statusFilter === 'pendente'
                            ? 'bg-yellow-600 text-white'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                            }`}
                    >
                        Pendentes
                    </button>
                    <button
                        onClick={() => setStatusFilter('atrasado')}
                        className={`px-4 py-2 rounded-lg transition-colors ${statusFilter === 'atrasado'
                            ? 'bg-red-600 text-white'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                            }`}
                    >
                        Atrasadas
                    </button>
                    <button
                        onClick={() => setStatusFilter('pago')}
                        className={`px-4 py-2 rounded-lg transition-colors ${statusFilter === 'pago'
                            ? 'bg-green-600 text-white'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                            }`}
                    >
                        Pagas
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Aluno
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Plano
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Valor
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Vencimento
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Ações
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {filteredMensalidades.map((mensalidade) => (
                                <tr key={mensalidade.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                                            {mensalidade.aluno?.nome}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-600 dark:text-gray-400">
                                            {mensalidade.plano?.nome}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-semibold text-gray-900 dark:text-white">
                                            {formatCurrency(mensalidade.valor)}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-600 dark:text-gray-400">
                                            {formatDate(mensalidade.vencimento)}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(mensalidade.status)}`}>
                                            {getStatusLabel(mensalidade.status)}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        {mensalidade.status !== 'pago' && (
                                            <button
                                                onClick={() => handleOpenPaymentModal(mensalidade)}
                                                className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                                            >
                                                <DollarSign className="w-4 h-4 inline mr-1" />
                                                Registrar Pagamento
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filteredMensalidades.length === 0 && (
                    <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                        Nenhuma mensalidade encontrada
                    </div>
                )}
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title={modalMode === 'create' ? 'Nova Mensalidade' : 'Registrar Pagamento'}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    {modalMode === 'create' ? (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Aluno
                                </label>
                                <select
                                    required
                                    value={formData.aluno_id}
                                    onChange={(e) => setFormData({ ...formData, aluno_id: e.target.value })}
                                    className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-primary-500 focus:border-primary-500"
                                >
                                    <option value="">Selecione um aluno...</option>
                                    {alunos.map((aluno) => (
                                        <option key={aluno.id} value={aluno.id}>
                                            {aluno.nome}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Plano
                                </label>
                                <select
                                    required
                                    value={formData.plano_id}
                                    onChange={handlePlanoChange}
                                    className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-primary-500 focus:border-primary-500"
                                >
                                    <option value="">Selecione um plano...</option>
                                    {planos.filter(p => p.ativo).map((plano) => (
                                        <option key={plano.id} value={plano.id}>
                                            {plano.nome}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Valor (R$)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        required
                                        value={formData.valor}
                                        onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
                                        className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-primary-500 focus:border-primary-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Vencimento
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={formData.vencimento}
                                        onChange={(e) => setFormData({ ...formData, vencimento: e.target.value })}
                                        className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-primary-500 focus:border-primary-500"
                                    />
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg mb-4">
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Resumo da Cobrança</p>
                                <div className="flex justify-between items-center text-sm font-medium text-gray-900 dark:text-white">
                                    <span>{selectedMensalidade?.aluno?.nome}</span>
                                    <span>{formatCurrency(selectedMensalidade?.valor)}</span>
                                </div>
                                <p className="text-xs text-gray-500 mt-1">
                                    Vencimento: {formatDate(selectedMensalidade?.vencimento)}
                                </p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Forma de Pagamento
                                </label>
                                <select
                                    required
                                    value={formData.metodo}
                                    onChange={(e) => setFormData({ ...formData, metodo: e.target.value })}
                                    className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-primary-500 focus:border-primary-500"
                                >
                                    <option value="pix">Pix</option>
                                    <option value="cartao">Cartão de Crédito</option>
                                    <option value="dinheiro">Dinheiro</option>
                                    <option value="transferencia">Transferência</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Valor Pago (R$)
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    required
                                    value={formData.valor}
                                    onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
                                    className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-primary-500 focus:border-primary-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Observações
                                </label>
                                <textarea
                                    rows="3"
                                    value={formData.observacoes}
                                    onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                                    className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-primary-500 focus:border-primary-500"
                                ></textarea>
                            </div>
                        </>
                    )}

                    <div className="flex justify-end gap-3 mt-6">
                        <button
                            type="button"
                            onClick={handleCloseModal}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600 rounded-lg transition-colors"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors"
                        >
                            {modalMode === 'create' ? 'Salvar Mensalidade' : 'Confirmar Pagamento'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
