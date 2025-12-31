import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import api from '../lib/api';
import { formatCurrency } from '../lib/utils';
import Modal from '../components/Modal';

export default function Planos() {
    const [planos, setPlanos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentPlano, setCurrentPlano] = useState(null);
    const [formData, setFormData] = useState({
        nome: '',
        valor: '',
        frequencia: 'mensal',
        descricao: '',
        ativo: true
    });

    useEffect(() => {
        fetchPlanos();
    }, []);

    const fetchPlanos = async () => {
        try {
            const response = await api.get('/api/planos');
            setPlanos(response.data.planos || []);
        } catch (error) {
            console.error('Error fetching plans:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (plano = null) => {
        if (plano) {
            setCurrentPlano(plano);
            setFormData({
                nome: plano.nome,
                valor: plano.valor,
                frequencia: plano.frequencia,
                descricao: plano.descricao || '',
                ativo: plano.ativo
            });
        } else {
            setCurrentPlano(null);
            setFormData({
                nome: '',
                valor: '',
                frequencia: 'mensal',
                descricao: '',
                ativo: true
            });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCurrentPlano(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (currentPlano) {
                await api.put(`/api/planos/${currentPlano.id}`, formData);
            } else {
                await api.post('/api/planos', formData);
            }
            fetchPlanos();
            handleCloseModal();
        } catch (error) {
            console.error('Error saving plan:', error);
            alert('Erro ao salvar plano');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Tem certeza que deseja excluir este plano?')) {
            try {
                await api.delete(`/api/planos/${id}`);
                fetchPlanos();
            } catch (error) {
                console.error('Error deleting plan:', error);
                alert('Erro ao excluir plano');
            }
        }
    };

    const getFrequenciaLabel = (freq) => {
        const labels = {
            mensal: 'Mensal',
            trimestral: 'Trimestral',
            anual: 'Anual',
        };
        return labels[freq] || freq;
    };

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
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Planos</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">Gerenciar planos de assinatura</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="flex items-center space-x-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
                >
                    <Plus className="w-4 h-4" />
                    <span>Novo Plano</span>
                </button>
            </div>

            {/* Plans grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {planos.map((plano) => (
                    <div
                        key={plano.id}
                        className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700 card-hover"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white">{plano.nome}</h3>
                                <span className="inline-block mt-2 px-2 py-1 text-xs font-semibold rounded-full bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-400">
                                    {getFrequenciaLabel(plano.frequencia)}
                                </span>
                            </div>
                            <div className="text-3xl font-bold text-primary-600 dark:text-primary-400">
                                {formatCurrency(plano.valor)}
                            </div>
                        </div>

                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-6 min-h-[40px]">
                            {plano.descricao || 'Sem descrição'}
                        </p>

                        <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-700">
                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${plano.ativo
                                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
                                }`}>
                                {plano.ativo ? 'Ativo' : 'Inativo'}
                            </span>
                            <div className="flex space-x-2">
                                <button
                                    onClick={() => handleOpenModal(plano)}
                                    className="p-2 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded transition-colors"
                                >
                                    <Edit className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => handleDelete(plano.id)}
                                    className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {planos.length === 0 && (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                    Nenhum plano cadastrado
                </div>
            )}

            <Modal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title={currentPlano ? 'Editar Plano' : 'Novo Plano'}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Nome do Plano
                        </label>
                        <input
                            type="text"
                            required
                            value={formData.nome}
                            onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                            className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-primary-500 focus:border-primary-500"
                        />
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
                                Frequência
                            </label>
                            <select
                                value={formData.frequencia}
                                onChange={(e) => setFormData({ ...formData, frequencia: e.target.value })}
                                className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-primary-500 focus:border-primary-500"
                            >
                                <option value="mensal">Mensal</option>
                                <option value="trimestral">Trimestral</option>
                                <option value="anual">Anual</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Descrição
                        </label>
                        <textarea
                            rows="3"
                            value={formData.descricao}
                            onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                            className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-primary-500 focus:border-primary-500"
                        ></textarea>
                    </div>

                    <div className="flex items-center">
                        <input
                            type="checkbox"
                            id="ativo"
                            checked={formData.ativo}
                            onChange={(e) => setFormData({ ...formData, ativo: e.target.checked })}
                            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                        <label htmlFor="ativo" className="ml-2 block text-sm text-gray-700 dark:text-gray-300">
                            Plano Ativo
                        </label>
                    </div>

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
                            Salvar
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
