using Plugin.BLE.Abstractions;
using Plugin.BLE.Abstractions.Contracts;
using Plugin.BLE.Abstractions.EventArgs;
using Plugin.BLE.Abstractions.Exceptions;
using System;
using System.Diagnostics;
using System.Reflection;
using System.Text;
using TorkOneApp.Views;
using Xamarin.Essentials;

namespace TorkOneApp.BluetoothConfig
{
    class BluetoothConnectG
    {
        public async static void SearchDevice()
        {
            try
            {

                if (BLEt.bluetoothLE.State == BluetoothState.On)
                {
                    if (!BLEt.Adaptador.IsScanning)
                    {
                        BLEt.Adaptador.ScanTimeout = 10000;
                        BLEt.Adaptador.ScanMode = ScanMode.Balanced;
                        //BLEt.Adaptador.DeviceDiscovered += (obj, a) =>
                        //{
                        //};
                        BLEt.Adaptador.DeviceDiscovered += Discovered;
                        await BLEt.Adaptador.StartScanningForDevicesAsync();
                    }
                }
            }
            catch (Exception) { }
        }

        public static void Discovered(object sender, DeviceEventArgs a)
        {
            try
            {
                Debug.WriteLine(a.Device);
                if (!BLEt.list.Contains(a.Device))
                {
                    if (!String.IsNullOrEmpty(a.Device.Name))
                    {
                        if (SettingsCore.DevMode)
                        {
                            BLEt.list.Add(a.Device);

                            if (SettingsCore.AutoG)
                            {
                                var obj = a.Device.NativeDevice;
                                PropertyInfo propInfo;
                                string address;
                                if (DeviceInfo.Platform.ToString() == "iOS") { string[] step1 = obj.ToString().Replace("<", "").Split(','); address = step1[1].Replace(" identifier = ", ""); }
                                else { propInfo = obj.GetType().GetProperty("Address"); address = (string)propInfo.GetValue(obj, null); }
                                string autog_data = SettingsCore.AutoG_Data;
                                if (autog_data.Contains(address))
                                {
                                    AutoConnect(a.Device);
                                }
                            }
                        }
                        else
                        {
                            if (a.Device.Name.Contains("PEDAL"))
                            {
                                a.Device.UpdateRssiAsync();
                                BLEt.list.Add(a.Device);

                                if (SettingsCore.AutoG)
                                {
                                    var obj = a.Device.NativeDevice;
                                    PropertyInfo propInfo;
                                    string address;
                                    if (DeviceInfo.Platform.ToString() == "iOS") { string[] step1 = obj.ToString().Replace("<", "").Split(','); address = step1[1].Replace(" identifier = ", ""); }
                                    else { propInfo = obj.GetType().GetProperty("Address"); address = (string)propInfo.GetValue(obj, null); }
                                    string autog_data = Preferences.Get("autog_data", "");
                                    if (autog_data.Contains(address))
                                    {
                                        AutoConnect(a.Device);
                                    }
                                }
                            }
                        }
                    }
                }
            }
            catch (Exception) { }

        }

        public async static void ComunicationDevice(int ServiceIndex, int CharacIndex, bool resetvalue = false)
        {
            try
            {
                var Services = await BLEt.Device.GetServicesAsync();
                var Service_S = Services[ServiceIndex].Id;
                BLEt.ServiceLE = await BLEt.Device.GetServiceAsync(Service_S);

                var Charac_S = await BLEt.ServiceLE.GetCharacteristicsAsync();
                BLEt.CharacLE = await BLEt.ServiceLE.GetCharacteristicAsync(Charac_S[CharacIndex].Id);

                BLEt.CharacLE.ValueUpdated += UpdateCommunication;
                await BLEt.CharacLE.StartUpdatesAsync();


                if (resetvalue)
                {
                    if (SettingsCore.OriginalPedal)
                    {
                        byte[] bt = new byte[1];
                        bt[0] = 0;
                        await BLEt.CharacLE.WriteAsync(bt);
                    }
                    else
                    {
                        byte[] bt = new byte[1];
                        bt[0] = 115;
                        await BLEt.CharacLE.WriteAsync(bt);
                    }
                }
                BLEt.Reconnect = true;
            }
            catch (Exception) { throw; }
        }

        public static void UpdateCommunication(object sender, CharacteristicUpdatedEventArgs e)
        {
            try
            {
                BLEt.ValorByte = new byte[255];
                var readbyte = e.Characteristic.Value;
                string result = Encoding.Default.GetString(readbyte);
                BLEt.ValorString = result;
            }
            catch (Exception) { }
        }

        public static async void WriteByte(byte value)
        {
            try
            {
                if (BLEt.Device != null)
                {
                    if (BLEt.Device.State == DeviceState.Connected)
                    {
                        byte[] bt = new byte[1];
                        bt[0] = value;
                        await BLEt.CharacLE.WriteAsync(bt);
                        Debug.WriteLine($"Write_{value}");
                    }
                }
            }
            catch (Exception) { }
        }

        public static async void AutoConnect(IDevice d)
        {
            try
            {
                if (BLEt.bluetoothLE.State == BluetoothState.On)
                {
                    if (d.Name.Contains("PEDAL"))
                    {
                        try
                        {
                            BLEt.Device = d;
                            await BLEt.Adaptador.StopScanningForDevicesAsync();
                            await BLEt.Adaptador.ConnectToDeviceAsync(d);

                            var plataform = DeviceInfo.Platform;
                            if (plataform.ToString() == "iOS")
                            {
                                BluetoothConnectG.ComunicationDevice(1, 0, true);
                            }
                            else
                            {
                                BluetoothConnectG.ComunicationDevice(3, 0, true);
                            }
                        }
                        catch (DeviceConnectionException) { throw; }
                        catch (Exception) { throw; }

                    }
                }
            }
            catch (Exception) { }
        }
    }
}
