using System;
using System.Collections.Generic;
using System.Text;
using Xamarin.Essentials;

namespace TorkOneApp.BluetoothConfig
{
    // classe criada para fazer o gerenciamento das duas antenas no mesmo app!
    public class BluetoothCoreG
    {
        public static void WriteByteCore(byte value)
        {
            if (SettingsCore.BluetoothAntenaG == false)
            {
                // antena B // Low Energy

                if (SettingsCore.SyncChip)
                {
                    if (SettingsCore.BluetoothAntenaP == true)
                    {
                        BluetoothConnectG.WriteByte(value);
                        BluetoothConnectPAA.Write(ConvertMap.SyncChip_GtoP(value));
                    }
                    else
                    {
                        BluetoothConnectG.WriteByte(value);
                        BluetoothConnectP.WriteByte(ConvertMap.SyncChip_GtoP(value));
                    }
                }
                else
                { BluetoothConnectG.WriteByte(value); }
            }
            else
            {
                // antena A
                if (SettingsCore.SyncChip)
                {
                    if (SettingsCore.BluetoothAntenaP == true)
                    {
                        BluetoothConnectGAA.Write(value);
                        BluetoothConnectPAA.Write(ConvertMap.SyncChip_GtoP(value));
                    }
                    else
                    {
                        BluetoothConnectGAA.Write(value);
                        BluetoothConnectP.WriteByte(ConvertMap.SyncChip_GtoP(value));
                    }
                }
                else { BluetoothConnectGAA.Write(value); }

            }
        }

        public static void WriteMeuSetup(byte value)
        {
            if (SettingsCore.BluetoothAntenaG == true)
            {
                BluetoothConnectGAA.Write(value);
            }
            else
            {
                BluetoothConnectG.WriteByte(value);
            }
        }
    }
}
