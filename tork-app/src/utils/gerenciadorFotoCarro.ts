import { modeloToFile, getModeloById, ModeloFotoCarroId } from '@/src/constants/modelosFotoCarro';
import { OrigemFoto } from '@/src/hooks/useCarros';

/**
 * Gerencia o estado da foto do carro (customizada, modelo ou sem foto)
 */
export class GerenciadorFotoCarro {
    private origem: OrigemFoto | null = null;
    private previewUri: string | null = null;
    private fotoInicial: string | null = null; // URL da foto já salva no backend

    /**
     * Define a foto inicial do carro (já salva no backend)
     * Usado ao carregar um carro existente para edição
     */
    setFotoInicial(fotoCustomizada: any, fotoModelo: any) {
        // Se tem foto customizada
        if (fotoCustomizada) {
            this.fotoInicial = fotoCustomizada.url;
            this.previewUri = fotoCustomizada.url;
            this.origem = null;
        }
        // Se tem foto de modelo
        else if (fotoModelo) {
            this.fotoInicial = fotoModelo.url;
            this.origem = { tipo: 'modelo', modeloId: fotoModelo.modelo_id };
            
            // Atualiza preview para usar asset local ao invés da URL do Cloudinary
            const modelo = getModeloById(fotoModelo.modelo_id);
            if (modelo) {
                const { Image } = require('react-native');
                const resolvedAsset = Image.resolveAssetSource(modelo.imagemLocal);
                this.previewUri = resolvedAsset.uri;
            } else {
                // Fallback para URL do Cloudinary se modelo não encontrado localmente
                this.previewUri = fotoModelo.url;
            }
        }
        // Sem foto
        else {
            this.fotoInicial = null;
            this.previewUri = null;
            this.origem = null;
        }
    }

    /**
     * Define uma foto customizada (da galeria ou câmera)
     */
    setFotoCustomizada(uri: string, arquivo: File) {
        this.origem = { tipo: 'customizada', arquivo };
        this.previewUri = uri;
    }

    /**
     * Define um modelo de foto pré-definido
     */
    async setFotoModelo(modeloId: ModeloFotoCarroId): Promise<void> {
        const modelo = getModeloById(modeloId);
        if (!modelo) {
            throw new Error(`Modelo ${modeloId} não encontrado`);
        }

        this.origem = { tipo: 'modelo', modeloId };
        
        // Para preview, resolver o asset
        const { Image } = require('react-native');
        const resolvedAsset = Image.resolveAssetSource(modelo.imagemLocal);
        this.previewUri = resolvedAsset.uri;
    }

    /**
     * Marca para remover a foto atual
     */
    removerFoto() {
        this.origem = { tipo: 'remover' };
        this.previewUri = null;
    }

    /**
     * Limpa a seleção atual (mas mantém foto inicial se houver)
     */
    limpar() {
        this.origem = null;
        this.previewUri = this.fotoInicial; // Volta para foto inicial
    }

    /**
     * Limpa tudo (incluindo foto inicial)
     */
    limparTudo() {
        this.origem = null;
        this.previewUri = null;
        this.fotoInicial = null;
    }

    /**
     * Retorna a URI para preview da imagem
     * Prioridade: seleção nova (origem) > foto inicial (já salva)
     */
    getPreviewUri(): string | null {
        // Se removeu, retorna null
        if (this.origem?.tipo === 'remover') {
            return null;
        }
        
        // Se tem seleção nova, usa ela
        if (this.previewUri && this.origem) {
            return this.previewUri;
        }

        // Caso contrário, mostra a foto inicial (se houver)
        return this.fotoInicial;
    }

    /**
     * Verifica se há alguma foto selecionada (nova ou inicial)
     */
    temFoto(): boolean {
        // Se marcou para remover, não tem foto
        if (this.origem?.tipo === 'remover') {
            return false;
        }
        
        // Tem foto se: tem nova seleção OU tem foto inicial
        return this.origem !== null || this.fotoInicial !== null;
    }

    /**
     * Verifica se está marcado para remover
     */
    deveRemover(): boolean {
        return this.origem?.tipo === 'remover';
    }

    /**
     * Verifica se houve mudanças em relação à foto inicial
     * Útil para habilitar/desabilitar botão "Salvar" em telas de edição
     */
    temMudancas(): boolean {
        return this.origem !== null;
    }

    /**
     * Obtém o arquivo File para enviar ao backend
     * - Se for customizada, retorna o arquivo direto
     * - Se for modelo, retorna null (apenas modelo_id será enviado)
     * - Se for remover, retorna null
     */
    async getArquivoParaEnvio(): Promise<File | null> {
        if (!this.origem) return null;

        switch (this.origem.tipo) {
            case 'customizada':
                return this.origem.arquivo;
            
            case 'modelo':
                // ✅ OTIMIZAÇÃO: Não converte modelo para arquivo
                // Backend apenas recebe modelo_id e cria referência
                return null;
            
            case 'remover':
                return null;
            
            default:
                return null;
        }
    }

    /**
     * Prepara os dados para criar/atualizar carro
     */
    async prepararDadosParaEnvio(): Promise<{
        arquivoFoto?: File;
        apagarFoto?: boolean;
        modelo_id?: ModeloFotoCarroId;
    }> {
        if (!this.origem) {
            return {};
        }

        if (this.origem.tipo === 'remover') {
            return { apagarFoto: true };
        }

        // Se for modelo, envia apenas o ID (SEM upload!)
        if (this.origem.tipo === 'modelo') {
            return { modelo_id: this.origem.modeloId };
        }

        // Se for customizada, envia o arquivo
        if (this.origem.tipo === 'customizada') {
            const arquivo = await this.getArquivoParaEnvio();
            return arquivo ? { arquivoFoto: arquivo } : {};
        }

        return {};
    }
}

/**
 * Hook auxiliar para gerenciar foto do carro
 */
export function useGerenciadorFoto() {
    const gerenciador = new GerenciadorFotoCarro();
    return gerenciador;
}
