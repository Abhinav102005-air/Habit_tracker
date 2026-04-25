import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { collection, query, where, onSnapshot, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const EventContext = createContext();

export function useEvents() {
  return useContext(EventContext);
}

export function EventProvider({ children }) {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setEvents([]);
      setLoading(false);
      return;
    }

    const q = query(collection(db, 'events'), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = [];
      snapshot.forEach(docSnap => {
        docs.push({ id: docSnap.id, ...docSnap.data() });
      });
      setEvents(docs);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching events:", error);
      toast.error("Failed to load events");
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  const addEvent = async (eventData) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'events'), {
        userId: user.uid,
        createdAt: new Date().toISOString(),
        ...eventData
      });
      toast.success('Event added');
    } catch (error) {
      console.error("Error adding event:", error);
      toast.error('Failed to add event');
      throw error;
    }
  };

  const updateEvent = async (eventId, updates) => {
    try {
      const eventRef = doc(db, 'events', eventId);
      await updateDoc(eventRef, updates);
      toast.success('Event updated');
    } catch (error) {
      console.error("Error updating event:", error);
      toast.error('Failed to update event');
      throw error;
    }
  };

  const deleteEvent = async (eventId) => {
    try {
      const eventRef = doc(db, 'events', eventId);
      await deleteDoc(eventRef);
      toast.success('Event deleted');
    } catch (error) {
      console.error("Error deleting event:", error);
      toast.error('Failed to delete event');
      throw error;
    }
  };

  return (
    <EventContext.Provider value={{ events, loading, addEvent, updateEvent, deleteEvent }}>
      {children}
    </EventContext.Provider>
  );
}
