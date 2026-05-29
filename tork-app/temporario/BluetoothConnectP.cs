using Plugin.BLE.Abstractions;
using Plugin.BLE.Abstractions.Contracts;
using Plugin.BLE.Abstractions.EventArgs;
using Plugin.BLE.Abstractions.Exceptions;
using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.Diagnostics;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading.Tasks;
using Xamarin.Essentials;
using Xamarin.Forms.PlatformConfiguration.TizenSpecific;

namespace TorkOneApp.BluetoothConfig
{
    class BluetoothConnectP
    {
        public async static void SearchDevice()
        {
            try
            {
                if (BLEtPiggy.bluetoothLE.State == BluetoothState.On)
                {
                    if (!BLEtPiggy.Adaptador.IsScanning)
                    {
                        BLEtPiggy.Adaptador.ScanTimeout = 10000;
                        BLEtPiggy.Adaptador.ScanMode = ScanMode.Balanced;
                        BLEtPiggy.Adaptador.DeviceDiscovered += Discovered;

                        await BLEtPiggy.Adaptador.StartScanningForDevicesAsync();
                    }
                }
            }
            catch (Exception)
            {
                throw;
            }
        }

        public static async void Discovered(object sender, DeviceEventArgs a)
        {
            if (!BLEtPiggy.list.Contains(a.Device))
            {
                if (!String.IsNullOrEmpty(a.Device.Name))
                {
                    if (Preferences.Get("dev", false))
                    {
                        BLEtPiggy.list.Add(a.Device);

                        if (Preferences.Get("autop", false))
                        {
                            var obj = a.Device.NativeDevice;
                            PropertyInfo propInfo;
                            string address;
                            if (DeviceInfo.Platform.ToString() == "iOS") { string[] step1 = obj.ToString().Replace("<", "").Split(','); address = step1[1].Replace(" identifier = ", ""); }
                            else { propInfo = obj.GetType().GetProperty("Address"); address = (string)propInfo.GetValue(obj, null); }
                            if (Preferences.Get("autop_data", "").Contains(address))
                            {
                                AutoConnect(a.Device);
                            }
                        }
                    }
                    else
                    {
                        if (a.Device.Name.Contains("TORK"))
                        {
                            a.Device.UpdateRssiAsync();
                            BLEtPiggy.list.Add(a.Device);

                            if (Preferences.Get("autop", false))
                            {
                                var obj = a.Device.NativeDevice;
                                PropertyInfo propInfo;
                                string address;
                                if (DeviceInfo.Platform.ToString() == "iOS") { string[] step1 = obj.ToString().Replace("<", "").Split(','); address = step1[1].Replace(" identifier = ", ""); }
                                else { propInfo = obj.GetType().GetProperty("Address"); address = (string)propInfo.GetValue(obj, null); }
                                if (Preferences.Get("autop_data", "").Contains(address))
                                {
                                    AutoConnect(a.Device);
                                }
                            }
                        }
                    }

                


                }
            }
        }

        public async static void ComunicationDevice(int ServiceIndex, int CharacIndex)
        {
            try
            {
                if (BLEtPiggy.Device != null)
                {

                    var Services = await BLEtPiggy.Device.GetServicesAsync();
                    var Service_S = Services[ServiceIndex].Id;
                    BLEtPiggy.ServiceLE = await BLEtPiggy.Device.GetServiceAsync(Service_S);

                    var Charac_S = await BLEtPiggy.ServiceLE.GetCharacteristicsAsync();
                    BLEtPiggy.CharacLE = await BLEtPiggy.ServiceLE.GetCharacteristicAsync(Charac_S[CharacIndex].Id);

                    BLEtPiggy.CharacLE.ValueUpdated += UpdateCommunication;
                    await BLEtPiggy.CharacLE.StartUpdatesAsync();

                    


                    byte[] bt = new byte[1];
                    bt[0] = 115;
                    await BLEtPiggy.CharacLE.WriteAsync(bt);

                    Debug.WriteLine("WriteCLASS");

                    BLEtPiggy.Reconnect = false;
                }
            }
            catch (Exception)
            {

                throw;
            }
        }

        public static void UpdateCommunication(object sender, CharacteristicUpdatedEventArgs e)
        {
            try
            {
                //BLEtPiggy.ValorByte = new byte[255];
                var readbyte = e.Characteristic.Value;
                string result = Encoding.Default.GetString(readbyte);
                BLEtPiggy.ValorString = result;

            }
            catch (Exception)
            {
                throw;
            }
        }

        public static async void WriteByte(byte value1)
        {
            try
            {
                if (BLEtPiggy.Device != null)
                {
                    if (BLEtPiggy.Device.State == DeviceState.Connected)
                    {
                        byte[] bt = new byte[2];
                        bt[0] = value1;
                        await BLEtPiggy.CharacLE.WriteAsync(bt);
                    }
                }

            }
            catch (Exception)
            {
            }
        }


        public static async void AutoConnect(IDevice d)
        {
            try
            {

                if (BLEtPiggy.bluetoothLE.State == BluetoothState.On)
                {
                    if (d.Name.Contains("TORK"))
                    {
                        try
                        {
                            BLEtPiggy.Device = d;
                            await BLEtPiggy.Adaptador.StopScanningForDevicesAsync();
                            await BLEtPiggy.Adaptador.ConnectToDeviceAsync(d);

                            var plataform = DeviceInfo.Platform;
                            if (plataform.ToString() == "iOS")
                            {
                                BluetoothConnectP.ComunicationDevice(1, 0);
                            }
                            else
                            {
                                BluetoothConnectP.ComunicationDevice(3, 0);
                            }
                        }
                        catch (DeviceConnectionException)
                        {
                            throw;
                        }
                        catch (Exception)
                        {

                            throw;
                        }

                    }
                }


            }
            catch (Exception)
            {

                throw;
            }
        }
    }
}
