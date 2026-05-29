using System;
using System.Collections.Generic;
using System.Text;
using System.Threading.Tasks;
using Xamarin.Forms;

namespace TorkOneApp.BluetoothConfig
{
    public class BluetoothConnectGAA
    {

        public static void StartConstructor()
        {
            DependencyService.Get<Interface.iBluetoothGAA>().StartConstructor();
        }

        public static void DisposeBluetooth()
        {
            DependencyService.Get<Interface.iBluetoothGAA>().DisposeBluetooth();
        }

        public static string ValueMap { get { return DependencyService.Get<Interface.iBluetoothGAA>().ValueMap; } set { ValueMap = DependencyService.Get<Interface.iBluetoothGAA>().ValueMap; } }

        public static bool PairedDevice()
        {
            return DependencyService.Get<Interface.iBluetoothGAA>().PairedDevice();
        }

        public static bool ConnectDevice()
        {
            return DependencyService.Get<Interface.iBluetoothGAA>().ConnectDevice();
        }
        public static bool EnableDevice()
        {
            return DependencyService.Get<Interface.iBluetoothGAA>().EnableDevice();
        }

        public static void UpdateRead()
        {
            DependencyService.Get<Interface.iBluetoothGAA>().UpdateRead();
        }

        public static void Write(byte buffer)
        {
            DependencyService.Get<Interface.iBluetoothGAA>().Write(buffer);
        }

        public static bool CheckBluetooth()
        {
            return DependencyService.Get<Interface.iBluetoothGAA>().CheckBluetooth();
        }
    }
}
