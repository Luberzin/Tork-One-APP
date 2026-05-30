using System;
using System.Collections.Generic;
using System.Text;
using Xamarin.Essentials;

namespace TorkOneApp
{
    public class SettingsCore
    {
        /// <summary>
        /// Deixar pedal original ao conectar
        /// </summary>
        public static bool OriginalPedal { get { return Preferences.Get("originalpedal", false); } set { Preferences.Set("originalpedal", value); } }

        /// <summary>
        /// Auto Conexão Gas Pedal para BLE
        /// </summary>
        public static bool AutoG { get { return Preferences.Get("autog", false); } set { Preferences.Set("autog", value); } }

        /// <summary>
        /// Armazena os Adress dos bluetooths conectado, para a função do AutoG
        /// </summary>
        public static string AutoG_Data { get { return Preferences.Get("autog_data", ""); } set { Preferences.Set("autog_data", value); } }

        /// <summary>
        /// Auto Conexão PiggyBack para BLE
        /// </summary>
        public static bool AutoP { get { return Preferences.Get("autop", false); } set { Preferences.Set("autop", value); } }

        /// <summary>
        /// Armazena os Adress dos bluetooths conectado, para a função do AutoP
        /// </summary>
        public static string AutoP_Data { get { return Preferences.Get("autop_data", ""); } set { Preferences.Set("autop_data", value); } }

        /// <summary>
        /// Cores do menu principal de acordo com os mapas
        /// </summary>
        public static bool MenuInterativo { get { return Preferences.Get("menuinterativo", false); } set { Preferences.Set("menuinterativo", value); } }

        /// <summary>
        /// Ativa e desativa o modo desenvolvedor
        /// </summary>
        public static bool DevMode { get { return Preferences.Get("dev", false); } set { Preferences.Set("dev", value); } }

        /// <summary>
        /// Defini o tipo de antena do dispositivo Gas Pedal : False para Antena B Low Entergy ///// True para Antena A
        /// </summary>
        public static bool BluetoothAntenaG { get { return Preferences.Get("bluetoothantenag", false); } set { Preferences.Set("bluetoothantenag", value); } }

        /// <summary>
        /// Defini o tipo de antena do dispositivo PiggyBack : False para Antena B Low Entergy ///// True para Antena A
        /// </summary>
        public static bool BluetoothAntenaP { get { return Preferences.Get("bluetoothantenap", false); } set { Preferences.Set("bluetoothantenap", value); } }

        /// <summary>
        /// Se irá iniciar na tela do Piggy // Caso valor for false, iniciará na tela Gas Pedal
        /// </summary>
        public static bool StartPiggy { get { return Preferences.Get("startpiggy", false); } set { Preferences.Set("startpiggy", value); } }


        #region SyncChip

        /// <summary>
        /// Habilita e desabilita o SyncChip
        /// </summary>
        public static bool SyncChip { get { return Preferences.Get("syncchip", false); } set { Preferences.Set("syncchip", value); } }


        #region GAS PEDAL TO PIGGY BACK


        /// <summary>
        /// SyncChip : Mapa Gas Pedal 0 para PiggyBack mapa x
        /// </summary>
        public static int ScGtoPm0 { get { return Preferences.Get("sc_gtop_m0", 0); } set { Preferences.Set("sc_gtop_m0", value); } }
        /// <summary>
        /// SyncChip : Mapa Gas Pedal 1 para PiggyBack mapa x
        /// </summary>
        public static int ScGtoPm1 { get { return Preferences.Get("sc_gtop_m1", 1); } set { Preferences.Set("sc_gtop_m1", value); } }
        /// <summary>
        /// SyncChip : Mapa Gas Pedal 2 para PiggyBack mapa x
        /// </summary>
        public static int ScGtoPm2 { get { return Preferences.Get("sc_gtop_m2", 2); } set { Preferences.Set("sc_gtop_m2", value); } }
        /// <summary>
        /// SyncChip : Mapa Gas Pedal 3 para PiggyBack mapa x
        /// </summary>
        public static int ScGtoPm3 { get { return Preferences.Get("sc_gtop_m3", 3); } set { Preferences.Set("sc_gtop_m3", value); } }
        /// <summary>
        /// SyncChip : Mapa Gas Pedal 4 para PiggyBack mapa x
        /// </summary>
        public static int ScGtoPm4 { get { return Preferences.Get("sc_gtop_m4", 4); } set { Preferences.Set("sc_gtop_m4", value); } }
        /// <summary>
        /// SyncChip : Mapa Gas Pedal 5 para PiggyBack mapa x
        /// </summary>
        public static int ScGtoPm5 { get { return Preferences.Get("sc_gtop_m5", 5); } set { Preferences.Set("sc_gtop_m5", value); } }
        /// <summary>
        /// SyncChip : Mapa Gas Pedal 6 para PiggyBack mapa x
        /// </summary>
        public static int ScGtoPm6 { get { return Preferences.Get("sc_gtop_m6", 6); } set { Preferences.Set("sc_gtop_m6", value); } }
        public static int ScGtoPmEco { get { return Preferences.Get("sc_gtop_m6", 6); } set { Preferences.Set("sc_gtop_m6", value); } }

        #endregion

        #region PIGGY BACK TO GAS PEDAL

        /// <summary>
        /// SyncChip : Mapa Piggy Back 0 para Gas Pedal mapa x
        /// </summary>
        public static int ScPtoGm0 { get { return Preferences.Get("sc_ptog_m0", 0); } set { Preferences.Set("sc_ptog_m0", value); } }
        /// <summary>
        /// SyncChip : Mapa Piggy Back 1 para Gas Pedal mapa x
        /// </summary>
        public static int ScPtoGm1 { get { return Preferences.Get("sc_ptog_m1", 1); } set { Preferences.Set("sc_ptog_m1", value); } }
        /// <summary>
        /// SyncChip : Mapa Piggy Back 2 para Gas Pedal mapa x
        /// </summary>
        public static int ScPtoGm2 { get { return Preferences.Get("sc_ptog_m2", 2); } set { Preferences.Set("sc_ptog_m2", value); } }
        /// <summary>
        /// SyncChip : Mapa Piggy Back 3 para Gas Pedal mapa x
        /// </summary>
        public static int ScPtoGm3 { get { return Preferences.Get("sc_ptog_m3", 3); } set { Preferences.Set("sc_ptog_m3", value); } }
        /// <summary>
        /// SyncChip : Mapa Piggy Back 4 para Gas Pedal mapa x
        /// </summary>
        public static int ScPtoGm4 { get { return Preferences.Get("sc_ptog_m4", 4); } set { Preferences.Set("sc_ptog_m4", value); } }
        /// <summary>
        /// SyncChip : Mapa Piggy Back 5 para Gas Pedal mapa x
        /// </summary>
        public static int ScPtoGm5 { get { return Preferences.Get("sc_ptog_m5", 5); } set { Preferences.Set("sc_ptog_m5", value); } }
        /// <summary>
        /// SyncChip : Mapa Piggy Back 6 para Gas Pedal mapa x
        /// </summary>
        public static int ScPtoGm6 { get { return Preferences.Get("sc_ptog_m6", 6); } set { Preferences.Set("sc_ptog_m6", value); } }

      
        #endregion

        #endregion



        #region MEU SETUP

        /// <summary>
        /// Config para exibir uma unica mensagem do MeuSetup para que o usuário configure
        /// </summary>
        public static bool Ms_FirstConfig { get { return Preferences.Get("ms_firstconfig", true); } set { Preferences.Set("ms_firstconfig", value); } }


        /// <summary>
        /// MeuSetup Gas Pedal
        /// </summary>
        public static int Ms_Gp { get { return Preferences.Get("ms_gp", 0); } set { Preferences.Set("ms_gp", value); } }

        /// <summary>
        /// MeuSetup PiggyBack
        /// </summary>
        public static int Ms_Pb { get { return Preferences.Get("ms_pb", 0); } set { Preferences.Set("ms_pb", value); } }

        #endregion
    }
}
