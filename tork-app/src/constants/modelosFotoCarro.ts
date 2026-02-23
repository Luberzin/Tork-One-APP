// Modelos de fotos pré-definidos para carros
// Os IDs correspondem ao enum ModeloFotoCarro do backend
export type ModeloFotoCarroId = 'MODELO_FOGO' | 'MODELO_RAIO' | 'MODELO_VELOCIMETRO';

export interface ModeloFotoCarro {
    id: ModeloFotoCarroId;
    nome: string;
    tipo: 'fogo' | 'raio' | 'velocimetro'; // Tipos baseados nos ícones mostrados
    imagemLocal: any; // require() do asset local
    descricao?: string;
}

export const MODELOS_FOTO_CARRO: ModeloFotoCarro[] = [
    {
        id: 'MODELO_FOGO',
        nome: 'Fogo',
        tipo: 'fogo',
        imagemLocal: require('../../assets/images/modelos-carro/fogo.png'),
        descricao: 'Modelo esportivo com chamas',
    },
    {
        id: 'MODELO_RAIO',
        nome: 'Raio',
        tipo: 'raio',
        imagemLocal: require('../../assets/images/modelos-carro/raio.png'),
        descricao: 'Modelo elétrico com raio',
    },
    {
        id: 'MODELO_VELOCIMETRO',
        nome: 'Velocímetro',
        tipo: 'velocimetro',
        imagemLocal: require('../../assets/images/modelos-carro/velocimetro.png'),
        descricao: 'Modelo de velocidade',
    },
];

// Função auxiliar para obter modelo por ID
export function getModeloById(id: ModeloFotoCarroId): ModeloFotoCarro | undefined {
    return MODELOS_FOTO_CARRO.find(modelo => modelo.id === id);
}

// Função para converter asset local em File
export async function modeloToFile(modelo: ModeloFotoCarro): Promise<File> {
    // Resolver o asset local para URI
    const asset = modelo.imagemLocal;
    // Se for um número (require retorna número), usar Image.resolveAssetSource
    const { Image } = require('react-native');
    const resolvedAsset = Image.resolveAssetSource(asset);
    
    // Fazer fetch do asset
    const response = await fetch(resolvedAsset.uri);
    const blob = await response.blob();
    
    // Criar File
    return new File([blob], `${modelo.id}.png`, { type: 'image/png' });
}
