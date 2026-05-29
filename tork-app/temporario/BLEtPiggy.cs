using Plugin.BLE.Abstractions.Contracts;
using System.Collections.ObjectModel;

namespace TorkOneApp.BluetoothConfig
{
    class BLEtPiggy
    {
        public static IAdapter Adaptador { get; set; }
        public static IBluetoothLE bluetoothLE { get; set; }
        public static IDevice Device { get; set; }
        public static ObservableCollection<IDevice> list { get; set; }


        ///


        public static ICharacteristic CharacLE { get; set; }
        public static IService ServiceLE { get; set; }


        //

        public static string ValorString { get; set; } = "0";
        public static byte[] ValorByte { get; set; }
        public static bool Reconnect { get; set; } = false;
        public static bool Traction { get; set; }
    }
}
