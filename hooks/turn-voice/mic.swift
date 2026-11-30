// Exits 0 while a process records from a microphone, and 1 while none does.
// With the arg output, it exits 0 while a process plays sound instead.
// turn-voice builds it once with swiftc, so a call or a song gets only the cue.
import CoreAudio
import Foundation

let system = AudioObjectID(kAudioObjectSystemObject)
let output = CommandLine.arguments.dropFirst().first == "output"

func address(_ selector: AudioObjectPropertySelector) -> AudioObjectPropertyAddress {
  AudioObjectPropertyAddress(
    mSelector: selector, mScope: kAudioObjectPropertyScopeGlobal, mElement: 0)
}

func read<T>(_ object: AudioObjectID, _ selector: AudioObjectPropertySelector, _ value: inout T)
  -> Bool
{
  var at = address(selector)
  var size = UInt32(MemoryLayout<T>.size)
  return AudioObjectGetPropertyData(object, &at, 0, nil, &size, &value) == noErr
}

// macOS 14.2 lists the processes that use audio and tells which of them record or play.
if #available(macOS 14.2, *) {
  var at = address(kAudioHardwarePropertyProcessObjectList)
  var size: UInt32 = 0
  if AudioObjectGetPropertyDataSize(system, &at, 0, nil, &size) == noErr {
    var list = [AudioObjectID](repeating: 0, count: Int(size) / MemoryLayout<AudioObjectID>.size)
    if AudioObjectGetPropertyData(system, &at, 0, nil, &size, &list) == noErr {
      for process in list {
        var running: UInt32 = 0
        let selector = output ? kAudioProcessPropertyIsRunningOutput : kAudioProcessPropertyIsRunningInput
        if read(process, selector, &running), running != 0 { exit(0) }
      }
      exit(1)
    }
  }
}

// An older macOS tells only whether the default input or output device runs.
var device = AudioDeviceID(0)
var running: UInt32 = 0
let selector = output ? kAudioHardwarePropertyDefaultOutputDevice : kAudioHardwarePropertyDefaultInputDevice
if read(system, selector, &device),
  read(device, kAudioDevicePropertyDeviceIsRunningSomewhere, &running), running != 0
{
  exit(0)
}
exit(1)
