import { ChevronUp } from "lucide-react-native";
import { TouchableOpacity, View } from "react-native";
import { useAppTheme } from "../hooks/useTemaTom";
import { Formik } from "formik";
import InputBar from "./InputBar";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import BotaoPadrao from "./BotaoPadrao";

interface PasswordFieldProps {
    ValidationSchema: any;
    onSubmiting: any;
    isLoading?: boolean;
    isFieldsVisible?: boolean;
    onClose?: () => void;
}

export default function PasswordField({ ValidationSchema, onSubmiting, isLoading, isFieldsVisible, onClose }: PasswordFieldProps){
    const { theme } = useAppTheme();
    const { t } = useTranslation();
    
    const senhaAntigaRef = useRef<any>(null);
    const senhaRef = useRef<any>(null);
    const confirmarSenhaRef = useRef<any>(null);

    return (
        <View className="w-full mb-4 bg-white dark:bg-tork-dark-gray border border-[#E6E6E6] dark:border-black rounded-2xl p-4 mt-4">
            <TouchableOpacity className="self-end" onPress={onClose} >
                <ChevronUp size={30} color= '#FF0000'/>
            </TouchableOpacity>
            <Formik
                initialValues={{ senhaAntiga: '', senha: '', confirmarSenha: '' }}
                validationSchema={ValidationSchema}
                onSubmit={onSubmiting}
            >
            {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
                <View>
                    {/* Campo de Senha Antiga */}
                    <InputBar
                        label={t("Senha antiga")}
                        placeholder={t("Digite sua senha antiga")}
                        value={values.senhaAntiga   }
                        onChangeText={handleChange('senhaAntiga')}
                        onBlur={handleBlur('senhaAntiga')}
                        error={typeof errors.senhaAntiga === 'string' ? errors.senhaAntiga : undefined}
                        touched={typeof touched.senhaAntiga === 'boolean' ? touched.senhaAntiga : undefined}
                        secureTextEntry // Esconde a senha
                        autoCapitalize="none"
                        //função de referência para o proximo componente
                        ref={senhaAntigaRef}
                        returnKeyType='next'
                        onSubmitEditing={() => senhaRef.current?.focus()}
                        submitBehavior='blurAndSubmit'
                    />

                    {/* Campo de Senha Nova */}
                    <InputBar
                        label={t("Senha nova")}
                        placeholder={t("Digite sua senha nova")}
                        value={values.senha}
                        onChangeText={handleChange('senha')}
                        onBlur={handleBlur('senha')}
                        error={typeof errors.senha === 'string' ? errors.senha : undefined}
                        touched={typeof touched.senha === 'boolean' ? touched.senha : undefined}
                        secureTextEntry // Esconde a senha
                        autoCapitalize="none"
                        //função de referência para o proximo componente
                        ref={senhaRef}
                        returnKeyType='next'
                        onSubmitEditing={() => confirmarSenhaRef.current?.focus()}
                        submitBehavior='blurAndSubmit'
                    />
                    {/* Campo de Confirmar Senha */}

                    <InputBar
                        label={t("Confirme a senha nova")}
                        placeholder={t("Digite sua senha novamente")}
                        value={values.confirmarSenha}
                        onChangeText={handleChange('confirmarSenha')}
                        onBlur={handleBlur('confirmarSenha')}
                        error={typeof errors.confirmarSenha === 'string' ? errors.confirmarSenha : undefined}
                        touched={typeof touched.confirmarSenha === 'boolean' ? touched.confirmarSenha : undefined}
                        secureTextEntry // Esconde a senha
                        autoCapitalize="none"
                        //função de referência para o proximo componente
                        ref={confirmarSenhaRef}
                        returnKeyType='done'
                        onSubmitEditing={() => handleSubmit()}
                        submitBehavior='submit'
                    />
                    <View className='h-[18%] w-[85%] self-center mt-8'>
                        <BotaoPadrao
                            onPress={() => handleSubmit()}
                            varianteBackgroundDark='dark-gray'
                            varianteBackgroundLight='black'
                            varianteFonte='roboto'
                            varianteTextColor='white'
                            isLoading={isLoading}
                            >
                            {t('Alterar Senha')}
                        </BotaoPadrao>
                    </View>

                </View>
            )}

            </Formik>
        </View>
    );
}