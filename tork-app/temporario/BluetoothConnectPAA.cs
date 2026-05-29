using System;
using System.Collections.Generic;
using System.Text;
using Xamarin.Forms;

namespace TorkOneApp.BluetoothConfig
{
    public class BluetoothConnectPAA
    {
        public static void StartConstructor()
        {
            DependencyService.Get<Interface.iBluetoothPAA>().StartConstructor();
        }

        public static void DisposeBluetooth()
        {
            DependencyService.Get<Interface.iBluetoothPAA>().DisposeBluetooth();
        }

        public static string ValueMap { get { return DependencyService.Get<Interface.iBluetoothPAA>().ValueMap; } set { ValueMap = DependencyService.Get<Interface.iBluetoothPAA>().ValueMap; } }

        public static bool PairedDevice()
        {
            return DependencyService.Get<Interface.iBluetoothPAA>().PairedDevice();
        }

        public static bool ConnectDevice()
        {
            return DependencyService.Get<Interface.iBluetoothPAA>().ConnectDevice();
        }
        public static bool EnableDevice()
        {
            return DependencyService.Get<Interface.iBluetoothPAA>().EnableDevice();
        }

        public static void UpdateRead()
        {
            DependencyService.Get<Interface.iBluetoothPAA>().UpdateRead();
        }

        public static void Write(byte buffer)
        {
            DependencyService.Get<Interface.iBluetoothPAA>().Write(buffer);
        }

        public static bool CheckBluetooth()
        {
            return DependencyService.Get<Interface.iBluetoothPAA>().CheckBluetooth();
        }
    }
}
