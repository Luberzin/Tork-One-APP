import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/axios';
import { useAuth } from '@/src/context/authContext';

interface Setup {
    id: number;
    NM_setup: string;
    map_pedalchip: number;
    map_piggyback: number;
    id_usuario: number;
}

interface CreateSetupDto {
    NM_setup: string;
    map_pedalchip: number;
    map_piggyback: number;
    id_usuario: number;
}

interface UpdateSetupDto {
    NM_setup?: string;
    map_pedalchip?: number;
    map_piggyback?: number;
}

export function useSetups() {
    const { user } = useAuth();
    const queryClient = useQueryClient();

    // Buscar setups do usuário logado
    const { data: setups, isLoading, isError, error, refetch } = useQuery<Setup[]>({
        queryKey: ['setups', user?.id],
        queryFn: async () => {
            const response = await api.get('/setup/usuario/meus-setups');
            return response.data;
        },
        enabled: !!user, // Só executa a query se houver usuário logado
        retry: false,
    });

    // Criar novo setup
    const createSetupMutation = useMutation({
        mutationFn: async (data: CreateSetupDto) => {
            const response = await api.post('/setup', data);
            return response.data;
        },
        onSuccess: () => {
            // Invalida e refaz a query dos setups após criar um novo
            queryClient.invalidateQueries({ queryKey: ['setups', user?.id] });
        },
    });

    // Atualizar setup existente
    const updateSetupMutation = useMutation({
        mutationFn: async ({ id, data }: { id: number; data: UpdateSetupDto }) => {
            const response = await api.patch(`/setup/${id}`, data);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['setups', user?.id] });
        },
    });

    // Deletar setup
    const deleteSetupMutation = useMutation({
        mutationFn: async (id: number) => {
            const response = await api.delete(`/setup/${id}`);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['setups', user?.id] });
        },
    });

    // Buscar setup por ID
    const getSetupById = (id: number): Setup | undefined => {
        return setups?.find(setup => setup.id === id);
    };

    return {
        setups: setups || [],
        isLoading,
        isError,
        error,
        refetch,
        createSetup: createSetupMutation.mutate,
        createSetupAsync: createSetupMutation.mutateAsync,
        isCreating: createSetupMutation.isPending,
        createError: createSetupMutation.error,
        updateSetup: updateSetupMutation.mutate,
        updateSetupAsync: updateSetupMutation.mutateAsync,
        isUpdating: updateSetupMutation.isPending,
        updateError: updateSetupMutation.error,
        deleteSetup: deleteSetupMutation.mutate,
        deleteSetupAsync: deleteSetupMutation.mutateAsync,
        isDeleting: deleteSetupMutation.isPending,
        deleteError: deleteSetupMutation.error,
        getSetupById,
    };
}
