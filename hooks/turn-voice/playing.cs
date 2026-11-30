using System;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Threading;

// A song, a film or a meeting already plays, so the voice stays quiet over it.
static partial class TurnVoice {
    // TURN_VOICE_PLAYING=1 or 0 forces the state, for the tests and for a sound the check misses.
    static bool AudioPlaying() {
        string force = Environment.GetEnvironmentVariable("TURN_VOICE_PLAYING");
        if (force == "1" || force == "0") return force == "1";
        try {
            var meters = SessionMeters();
            var hits = new int[meters.Length];
            // A peak of 0.0005 is -66 dB. Samples 200 ms apart pass a short ding and catch a quiet scene.
            for (int round = 0; round < 4; round++) {
                if (round > 0) Thread.Sleep(200);
                for (int i = 0; i < meters.Length; i++) {
                    float peak;
                    if (meters[i].Meter.GetPeakValue(out peak) == 0 && peak > 0.0005f) hits[i]++;
                }
            }
            for (int i = 0; i < meters.Length; i++)
                if (hits[i] >= 2) { Log("audio from " + meters[i].App); return true; }
            return false;
        } catch (Exception e) { Log("audio check " + e.Message); return false; }
    }

    struct SessionMeter { public string App; public IAudioMeterInformation Meter; }

    // Each app session of each active output device, less the system sounds and the hook's own.
    static SessionMeter[] SessionMeters() {
        var list = new System.Collections.Generic.List<SessionMeter>();
        var devices = (IMMDeviceEnumerator)new MMDeviceEnumerator();
        IMMDeviceCollection all;
        devices.EnumAudioEndpoints(0, 1, out all);   // eRender, DEVICE_STATE_ACTIVE
        uint count;
        all.GetCount(out count);
        for (uint d = 0; d < count; d++) {
            IMMDevice device;
            all.Item(d, out device);
            Guid iid = typeof(IAudioSessionManager2).GUID;
            object manager;
            if (device.Activate(ref iid, 23, IntPtr.Zero, out manager) != 0) continue;   // CLSCTX_ALL
            IAudioSessionEnumerator sessions;
            if (((IAudioSessionManager2)manager).GetSessionEnumerator(out sessions) != 0) continue;
            int n;
            sessions.GetCount(out n);
            for (int s = 0; s < n; s++) {
                object session;
                if (sessions.GetSession(s, out session) != 0) continue;
                var control = (IAudioSessionControl2)session;
                if (control.IsSystemSoundsSession() == 0) continue;
                uint pid;
                control.GetProcessId(out pid);
                string app = ProcessName(pid);
                if (pid == Process.GetCurrentProcess().Id || app == "turn-voice") continue;
                list.Add(new SessionMeter { App = app, Meter = (IAudioMeterInformation)session });
            }
        }
        return list.ToArray();
    }

    static string ProcessName(uint pid) {
        try { return Process.GetProcessById((int)pid).ProcessName; } catch { return "pid " + pid; }
    }

    [ComImport, Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")] class MMDeviceEnumerator { }

    [ComImport, Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface IMMDeviceEnumerator {
        [PreserveSig] int EnumAudioEndpoints(int flow, uint mask, out IMMDeviceCollection devices);
    }

    [ComImport, Guid("0BD7A1BE-7A1A-44DB-8397-CC5392387B5E"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface IMMDeviceCollection {
        [PreserveSig] int GetCount(out uint count);
        [PreserveSig] int Item(uint index, out IMMDevice device);
    }

    [ComImport, Guid("D666063F-1587-4E43-81F1-B948E807363F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface IMMDevice {
        [PreserveSig] int Activate(ref Guid iid, int context, IntPtr parameters, [MarshalAs(UnmanagedType.IUnknown)] out object face);
    }

    // The two methods of IAudioSessionManager come first in the table.
    [ComImport, Guid("77AA99A0-1BD6-484F-8BC7-2C654C9A9B6F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface IAudioSessionManager2 {
        [PreserveSig] int GetAudioSessionControl();
        [PreserveSig] int GetSimpleAudioVolume();
        [PreserveSig] int GetSessionEnumerator(out IAudioSessionEnumerator sessions);
    }

    [ComImport, Guid("E2F5BB11-0570-40CA-ACDD-3AA01277DEE8"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface IAudioSessionEnumerator {
        [PreserveSig] int GetCount(out int count);
        [PreserveSig] int GetSession(int index, [MarshalAs(UnmanagedType.IUnknown)] out object session);
    }

    // The nine methods of IAudioSessionControl hold their places in the table, unused.
    [ComImport, Guid("BFB7FF88-7239-4FC9-8FA2-07C950BE9C6D"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface IAudioSessionControl2 {
        [PreserveSig] int GetState(); [PreserveSig] int GetDisplayName(); [PreserveSig] int SetDisplayName();
        [PreserveSig] int GetIconPath(); [PreserveSig] int SetIconPath(); [PreserveSig] int GetGroupingParam();
        [PreserveSig] int SetGroupingParam(); [PreserveSig] int RegisterAudioSessionNotification();
        [PreserveSig] int UnregisterAudioSessionNotification();
        [PreserveSig] int GetSessionIdentifier(); [PreserveSig] int GetSessionInstanceIdentifier();
        [PreserveSig] int GetProcessId(out uint pid);
        // S_OK for the system sounds session, S_FALSE for an app.
        [PreserveSig] int IsSystemSoundsSession();
    }

    [ComImport, Guid("C02216F6-8C67-4B5B-9D00-D008E73E0064"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface IAudioMeterInformation {
        [PreserveSig] int GetPeakValue(out float peak);
    }
}
