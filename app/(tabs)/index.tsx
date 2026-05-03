import React, { useEffect, useRef, useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { Audio } from 'expo-av'
import Slider from '@react-native-community/slider'

export default function App() {
  const soundRef = useRef<Audio.Sound | null>(null)

  const [isPlaying, setIsPlaying] = useState(false)
  const [duration, setDuration] = useState(0)
  const [position, setPosition] = useState(0)

  useEffect(() => {
    loadAudio()

    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync()
      }
    }
  }, [])

  const loadAudio = async () => {
    const { sound } = await Audio.Sound.createAsync(
      require('../../assets/song.mp3'),
      { shouldPlay: false }
    )

    soundRef.current = sound

    sound.setOnPlaybackStatusUpdate((status: any) => {
      if (status.isLoaded) {
        setDuration(status.durationMillis || 0)
        setPosition(status.positionMillis || 0)
        setIsPlaying(status.isPlaying)
      }
    })
  }

  const playPause = async () => {
    if (!soundRef.current) return

    if (isPlaying) {
      await soundRef.current.pauseAsync()
    } else {
      await soundRef.current.playAsync()
    }
  }

  const stop = async () => {
    if (soundRef.current) {
      await soundRef.current.stopAsync()
      setPosition(0)
    }
  }

  const seek = async (value: number) => {
    if (soundRef.current) {
      await soundRef.current.setPositionAsync(value)
    }
  }

  const formatTime = (millis: number) => {
    const minutes = Math.floor(millis / 60000)
    const seconds = Math.floor((millis % 60000) / 1000)
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Music Player</Text>

      <Slider
        style={{ width: '90%' }}
        minimumValue={0}
        maximumValue={duration}
        value={position}
        onSlidingComplete={seek}
        minimumTrackTintColor="#1db954"
        maximumTrackTintColor="#ccc"
      />

      <View style={styles.timeRow}>
        <Text style={styles.time}>{formatTime(position)}</Text>
        <Text style={styles.time}>{formatTime(duration)}</Text>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity onPress={stop} style={styles.btn}>
          <Text style={styles.btnText}>Stop</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={playPause} style={styles.btn}>
          <Text style={styles.btnText}>
            {isPlaying ? 'Pause' : 'Play'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    color: '#fff',
    fontSize: 24,
    marginBottom: 20,
  },
  controls: {
    flexDirection: 'row',
    marginTop: 20,
  },
  btn: {
    backgroundColor: '#1db954',
    padding: 12,
    marginHorizontal: 10,
    borderRadius: 8,
  },
  btnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '90%',
    marginTop: 10,
  },
  time: {
    color: '#fff',
  },
})