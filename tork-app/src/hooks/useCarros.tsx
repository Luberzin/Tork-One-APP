import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/axios';
import { useAuth } from '@/src/context/authContext';

interface FotoCustomizada {
    id: number;
    id_cloudinary: string;
    url: string;
    id_carro: number;
}

interface FotoModelo {
    id: number;
    modelo_id: string;
    nome: string;
    descricao?: string;
    id_cloudinary: string;
    url: string;
}

interface Carro {
    id: number;
    NM_carro: string;
    id_usuario: number;
    id_foto_customizada?: number | null;
    id_foto_modelo?: number | null;
    fotoCustomizada?: FotoCustomizada | null;
    fotoModelo?: FotoModelo | null;
}
import { ModeloFotoCarroId } from '../constants/modelosFotoCarro';

// Tipo para representar diferentes origens de foto
export type OrigemFoto = 
    | { tipo: 'customizada'; arquivo: File }
    | { tipo: 'modelo'; modeloId: ModeloFotoCarroId }
    | { tipo: 'remover' };

interface CreateCarroDto {
    NM_carro: string;
    id_usuario: number;
    arquivoFoto?: File;           // Arquivo binário da foto customizada (opcional)
    modelo_id?: ModeloFotoCarroId; // ID do modelo pré-definido usando ENUM (opcional)
}

interface UpdateCarroDto {
    NM_carro?: string;
    arquivoFoto?: File;           // Nova foto customizada
    modelo_id?: ModeloFotoCarroId; // ID do modelo pré-definido usando ENUM
    apagarFoto?: boolean;         // Flag para remover foto atual
}

export function useCarros() {
    const { user } = useAuth();
    const queryClient = useQueryClient();

    // Buscar carros do usuário logado
    const { data: carros, isLoading, isError, error, refetch } = useQuery<Carro[]>({
        queryKey: ['carros', user?.id],
        queryFn: async () => {
            const response = await api.get('/carro/usuario/meus-carros');
            return response.data;
        },
        enabled: !!user, // Só executa a query se houver usuário logado
        retry: false,
    });

    // Criar novo carro
    const createCarroMutation = useMutation({
        mutationFn: async (data: CreateCarroDto) => {
            const { arquivoFoto, ...carroData } = data;

            // Se houver foto, envia como FormData
            if (arquivoFoto) {
                const formData = new FormData();
                formData.append('NM_carro', carroData.NM_carro);
                formData.append('id_usuario', carroData.id_usuario.toString());
                formData.append('foto', arquivoFoto);

                const response = await api.post('/carro', formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                });
                return response.data;
            }

            // Sem foto, envia JSON normal
            const response = await api.post('/carro', carroData);
            return response.data;
        },
        onSuccess: () => {
            // Invalida e refaz a query dos carros após criar um novo
            queryClient.invalidateQueries({ queryKey: ['carros', user?.id] });
        },
    });

    // Atualizar carro existente (com ou sem foto)
    const updateCarroMutation = useMutation({
        mutationFn: async ({ id, data }: { id: number; data: UpdateCarroDto }) => {
            const { arquivoFoto, apagarFoto, modelo_id, ...carroData } = data;

            // Se houver foto, flag de apagar foto ou modelo, envia como FormData
            if (arquivoFoto || apagarFoto || modelo_id) {
                const formData = new FormData();
                if (carroData.NM_carro) {
                    formData.append('NM_carro', carroData.NM_carro);
                }
                if (arquivoFoto) {
                    formData.append('foto', arquivoFoto);
                }
                if (apagarFoto !== undefined) {
                    formData.append('apagarFoto', String(apagarFoto));
                }
                if (modelo_id) {
                    formData.append('modelo_id', modelo_id);
                }

                const response = await api.patch(`/carro/${id}`, formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                });
                return response.data;
            }

            // Sem foto, envia JSON normal
            const response = await api.patch(`/carro/${id}`, carroData);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['carros', user?.id] });
        },
    });

    // Deletar carro
    const deleteCarroMutation = useMutation({
        mutationFn: async (id: number) => {
            const response = await api.delete(`/carro/${id}`);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['carros', user?.id] });
        },
    });

    // Buscar carro por ID
    const getCarroById = (id: number): Carro | undefined => {
        return carros?.find(carro => carro.id === id);
    };

    return {
        carros: carros || [],
        isLoading,
        isError,
        error,
        refetch,
        
        // CRUD Carros
        createCarro: createCarroMutation.mutate,
        createCarroAsync: createCarroMutation.mutateAsync,
        isCreating: createCarroMutation.isPending,
        createError: createCarroMutation.error,
        
        updateCarro: updateCarroMutation.mutate,
        updateCarroAsync: updateCarroMutation.mutateAsync,
        isUpdating: updateCarroMutation.isPending,
        updateError: updateCarroMutation.error,
        
        deleteCarro: deleteCarroMutation.mutate,
        deleteCarroAsync: deleteCarroMutation.mutateAsync,
        isDeleting: deleteCarroMutation.isPending,
        deleteError: deleteCarroMutation.error,
        
        // Utilitários
        getCarroById,
    };
}