import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/axios';
import { useAuth } from '@/src/context/authContext';
import { ModeloFotoCarroId } from '../constants/modelosFotoCarro';
import { DispositivoBLE } from '@/src/context/carroSelecionadoContext';

// ─────────────────────────────────────────────────────────────────────────────
// TIPOS
// ─────────────────────────────────────────────────────────────────────────────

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

/** Shape retornado pelo backend (espelha o model Prisma) */
interface CarroAPI {
    id: number;
    NM_carro: string;
    id_usuario: number;
    id_foto_modelo?: number | null;
    // BLE — campos separados por tipo de dispositivo
    endereco_GPEDAL?: string | null;
    nome_GPEDAL?: string | null;
    endereco_PCHIP?: string | null;
    nome_PCHIP?: string | null;
    fotoCustomizada?: FotoCustomizada | null;
    fotoModelo?: FotoModelo | null;
}

/** Shape normalizado para uso no app */
export interface Carro {
    id: number;
    NM_carro: string;
    id_usuario: number;
    id_foto_modelo?: number | null;
    fotoCustomizada?: FotoCustomizada | null;
    fotoModelo?: FotoModelo | null;
    /**
     * Lista normalizada de dispositivos BLE vinculados.
     * Construída a partir dos campos endereco_GPEDAL / endereco_PCHIP do backend.
     */
    dispositivos: DispositivoBLE[];
}

export type OrigemFoto =
    | { tipo: 'customizada'; arquivo: File }
    | { tipo: 'modelo'; modeloId: ModeloFotoCarroId }
    | { tipo: 'remover' };

interface CreateCarroDto {
    NM_carro: string;
    id_usuario: number;
    arquivoFoto?: File;
    modelo_id?: ModeloFotoCarroId;
}

interface UpdateCarroDto {
    NM_carro?: string;
    arquivoFoto?: File;
    modelo_id?: ModeloFotoCarroId;
    apagarFoto?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// NORMALIZAÇÃO
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Converte o retorno bruto do backend (campos planos) em um objeto Carro
 * com a lista `dispositivos` já montada.
 */
function normalizarCarro(raw: CarroAPI): Carro {
    const dispositivos: DispositivoBLE[] = [];

    if (raw.endereco_GPEDAL) {
        dispositivos.push({
            tipo: 'G_PEDAL',
            id: raw.endereco_GPEDAL,
            nome: raw.nome_GPEDAL ?? null,
        });
    }

    if (raw.endereco_PCHIP) {
        dispositivos.push({
            tipo: 'P_CHIP',
            id: raw.endereco_PCHIP,
            nome: raw.nome_PCHIP ?? null,
        });
    }

    return {
        id: raw.id,
        NM_carro: raw.NM_carro,
        id_usuario: raw.id_usuario,
        id_foto_modelo: raw.id_foto_modelo,
        fotoCustomizada: raw.fotoCustomizada,
        fotoModelo: raw.fotoModelo,
        dispositivos,
    };
}

// ─────────────────────────────────────────────────────────────────────────────
// HOOK
// ─────────────────────────────────────────────────────────────────────────────

export function useCarros() {
    const { user } = useAuth();
    const queryClient = useQueryClient();

    // Buscar carros do usuário logado
    const { data: carros, isLoading, isError, error, refetch } = useQuery<Carro[]>({
        queryKey: ['carros', user?.id],
        queryFn: async () => {
            const response = await api.get('/carro/usuario/meus-carros');
            // Normaliza cada carro para incluir `dispositivos`
            return (response.data as CarroAPI[]).map(normalizarCarro);
        },
        enabled: !!user,
        retry: false,
    });

    // Criar novo carro
    const createCarroMutation = useMutation({
        mutationFn: async (data: CreateCarroDto) => {
            const { arquivoFoto, ...carroData } = data;

            if (arquivoFoto) {
                const formData = new FormData();
                formData.append('NM_carro', carroData.NM_carro);
                formData.append('id_usuario', carroData.id_usuario.toString());
                formData.append('foto', arquivoFoto);
                const response = await api.post('/carro', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
                return normalizarCarro(response.data);
            }

            const response = await api.post('/carro', carroData);
            return normalizarCarro(response.data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['carros', user?.id] });
        },
    });

    // Atualizar carro existente
    const updateCarroMutation = useMutation({
        mutationFn: async ({ id, data }: { id: number; data: UpdateCarroDto }) => {
            const { arquivoFoto, apagarFoto, modelo_id, ...carroData } = data;

            if (arquivoFoto || apagarFoto || modelo_id) {
                const formData = new FormData();
                if (carroData.NM_carro) formData.append('NM_carro', carroData.NM_carro);
                if (arquivoFoto) formData.append('foto', arquivoFoto);
                if (apagarFoto !== undefined) formData.append('apagarFoto', String(apagarFoto));
                if (modelo_id) formData.append('modelo_id', modelo_id);

                const response = await api.patch(`/carro/${id}`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
                return normalizarCarro(response.data);
            }

            const response = await api.patch(`/carro/${id}`, carroData);
            return normalizarCarro(response.data);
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

    const getCarroById = (id: number): Carro | undefined => {
        return carros?.find(carro => carro.id === id);
    };

    return {
        carros: carros || [],
        isLoading,
        isError,
        error,
        refetch,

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

        getCarroById,
    };
}