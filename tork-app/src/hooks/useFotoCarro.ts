import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';
import { GerenciadorFotoCarro } from '@/src/utils/gerenciadorFotoCarro';
import { ModeloFotoCarroId } from '@/src/constants/modelosFotoCarro';

/**
 * Serviços para seleção de fotos do carro
 */
export class FotoCarroService {
    /**
     * Solicita permissão e abre a galeria de fotos
     */
    static async selecionarDaGaleria(): Promise<{
        uri: string;
        arquivo: File;
    } | null> {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        
        if (status !== 'granted') {
            Alert.alert('Permissão negada', 'Precisamos de permissão para acessar suas fotos.');
            return null;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (result.canceled) {
            return null;
        }

        const uri = result.assets[0].uri;
        const arquivo = await this.converterUriParaFile(uri);

        return { uri, arquivo };
    }

    /**
     * Solicita permissão e abre a câmera
     */
    static async tirarFoto(): Promise<{
        uri: string;
        arquivo: File;
    } | null> {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        
        if (status !== 'granted') {
            Alert.alert('Permissão negada', 'Precisamos de permissão para usar a câmera.');
            return null;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (result.canceled) {
            return null;
        }

        const uri = result.assets[0].uri;
        const arquivo = await this.converterUriParaFile(uri);

        return { uri, arquivo };
    }

    /**
     * Converte URI local para objeto File
     */
    private static async converterUriParaFile(uri: string): Promise<File> {
        const response = await fetch(uri);
        const blob = await response.blob();
        return new File([blob], 'foto-carro.jpg', { type: 'image/jpeg' });
    }
}

/**
 * Estado da foto do carro para usar em componentes
 */
export interface EstadoFotoCarro {
    previewUri: string | null;
    temFoto: boolean;
    deveRemover: boolean;
}

/**
 * Ações disponíveis para gerenciar foto do carro
 */
export interface AcoesFotoCarro {
    setFotoInicial: (fotoCustomizada: any, fotoModelo: any) => void;
    selecionarDaGaleria: () => Promise<void>;
    tirarFoto: () => Promise<void>;
    selecionarModelo: (modeloId: ModeloFotoCarroId) => Promise<void>;
    removerFoto: () => void;
    limpar: () => void;
    limparTudo: () => void;
    temMudancas: () => boolean;
    prepararParaEnvio: () => Promise<{
        arquivoFoto?: File;
        apagarFoto?: boolean;
        modelo_id?: ModeloFotoCarroId;
    }>;
}

/**
 * Hook customizado para gerenciar foto do carro com estado React
 */
export function useFotoCarro(
    onEstadoAlterado?: (estado: EstadoFotoCarro) => void
): [EstadoFotoCarro, AcoesFotoCarro, GerenciadorFotoCarro] {
    const gerenciador = new GerenciadorFotoCarro();

    const getEstadoAtual = (): EstadoFotoCarro => ({
        previewUri: gerenciador.getPreviewUri(),
        temFoto: gerenciador.temFoto(),
        deveRemover: gerenciador.deveRemover(),
    });

    const notificarMudanca = () => {
        if (onEstadoAlterado) {
            onEstadoAlterado(getEstadoAtual());
        }
    };

    const acoes: AcoesFotoCarro = {
        setFotoInicial: (fotoCustomizada: any, fotoModelo: any) => {
            gerenciador.setFotoInicial(fotoCustomizada, fotoModelo);
            notificarMudanca();
        },

        selecionarDaGaleria: async () => {
            const resultado = await FotoCarroService.selecionarDaGaleria();
            if (resultado) {
                gerenciador.setFotoCustomizada(resultado.uri, resultado.arquivo);
                notificarMudanca();
            }
        },

        tirarFoto: async () => {
            const resultado = await FotoCarroService.tirarFoto();
            if (resultado) {
                gerenciador.setFotoCustomizada(resultado.uri, resultado.arquivo);
                notificarMudanca();
            }
        },

        selecionarModelo: async (modeloId: ModeloFotoCarroId) => {
            await gerenciador.setFotoModelo(modeloId);
            notificarMudanca();
        },

        removerFoto: () => {
            gerenciador.removerFoto();
            notificarMudanca();
        },

        limpar: () => {
            gerenciador.limpar();
            notificarMudanca();
        },

        limparTudo: () => {
            gerenciador.limparTudo();
            notificarMudanca();
        },

        temMudancas: () => gerenciador.temMudancas(),

        prepararParaEnvio: () => gerenciador.prepararDadosParaEnvio(),
    };

    return [getEstadoAtual(), acoes, gerenciador];
}
