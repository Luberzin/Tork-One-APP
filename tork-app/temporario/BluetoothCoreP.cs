using System;
using System.Collections.Generic;
using System.Text;

namespace TorkOneApp.BluetoothConfig
{
    public class BluetoothCoreP
    {
        public static void WriteByteCore(byte value)
        {
            if (SettingsCore.BluetoothAntenaP == false)
            {
                if (SettingsCore.SyncChip)
                {
                    if (SettingsCore.BluetoothAntenaG == true)
                    {
                        BluetoothConnectP.WriteByte(value);
                        BluetoothConnectGAA.Write(ConvertMap.SyncChip_PtoG(value));
                    }
                    else
                    {
                        BluetoothConnectP.WriteByte(value);
                        BluetoothConnectG.WriteByte(ConvertMap.SyncChip_PtoG(value));
                    }
                }
                else
                {
                    BluetoothConnectP.WriteByte(value);
                }
            }
            else
            {
                if (SettingsCore.SyncChip)
                {
                    if (SettingsCore.BluetoothAntenaG == true)
                    {
                        BluetoothConnectPAA.Write(value);
                        BluetoothConnectGAA.Write(ConvertMap.SyncChip_PtoG(value));
                    }
                    else
                    {
                        BluetoothConnectPAA.Write(value);
                        BluetoothConnectG.WriteByte(ConvertMap.SyncChip_PtoG(value));
                    }
                }
                else
                {
                    BluetoothConnectPAA.Write(value);
                }

            }
        }
        public static void WriteMeuSetup(byte value)
        {
            if (SettingsCore.BluetoothAntenaP == true)
            {
                BluetoothConnectPAA.Write(value);
            }
            else
            {
                BluetoothConnectP.WriteByte(value);
            }
        }
    }
}
