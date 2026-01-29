import { View, Text, StyleSheet, Pressable, Modal, FlatList, Animated } from 'react-native';
import { useState, useRef } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { User } from '@/types';

interface StaffSelectorProps {
  staff: User[];
  selectedStaff: User | null;
  onSelect: (user: User) => void;
  label?: string;
}

export function StaffSelector({
  staff,
  selectedStaff,
  onSelect,
  label = 'Responsible Staff',
}: StaffSelectorProps) {
  const theme = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const openModal = () => {
    setIsOpen(true);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const closeModal = () => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true,
    }).start(() => setIsOpen(false));
  };

  const handleSelect = (user: User) => {
    onSelect(user);
    closeModal();
  };

  const getRoleBadge = (role: User['role']) => {
    switch (role) {
      case 'admin':
        return { label: 'Admin', variant: 'error' as const };
      case 'manager':
        return { label: 'Manager', variant: 'warning' as const };
      default:
        return { label: 'Staff', variant: 'info' as const };
    }
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text>
      <Pressable
        onPress={openModal}
        style={[
          styles.selector,
          {
            backgroundColor: theme.cardAlt,
            borderColor: selectedStaff ? theme.primary : theme.border,
          },
        ]}
      >
        {selectedStaff ? (
          <View style={styles.selectedUser}>
            <Avatar
              uri={selectedStaff.avatar}
              name={selectedStaff.name}
              size="sm"
              showStatus
              status="online"
            />
            <View style={styles.selectedInfo}>
              <Text style={[styles.selectedName, { color: theme.text }]}>
                {selectedStaff.name}
              </Text>
              <Text style={[styles.selectedRole, { color: theme.textTertiary }]}>
                {selectedStaff.role.replace('_', ' ')}
              </Text>
            </View>
          </View>
        ) : (
          <View style={styles.placeholder}>
            <Ionicons name="person-outline" size={20} color={theme.textTertiary} />
            <Text style={[styles.placeholderText, { color: theme.textTertiary }]}>
              Select responsible person
            </Text>
          </View>
        )}
        <Ionicons name="chevron-down" size={20} color={theme.textTertiary} />
      </Pressable>

      <Modal visible={isOpen} transparent animationType="none">
        <Animated.View style={[styles.modalOverlay, { opacity: fadeAnim }]}>
          <Pressable style={styles.modalBackground} onPress={closeModal} />
          <Animated.View
            style={[
              styles.modalContent,
              {
                backgroundColor: theme.card,
                transform: [
                  {
                    translateY: fadeAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [100, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                Select Staff Member
              </Text>
              <Pressable onPress={closeModal}>
                <Ionicons name="close" size={24} color={theme.textSecondary} />
              </Pressable>
            </View>
            <FlatList
              data={staff}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => {
                const badge = getRoleBadge(item.role);
                const isSelected = selectedStaff?.id === item.id;
                return (
                  <Pressable
                    onPress={() => handleSelect(item)}
                    style={[
                      styles.staffItem,
                      {
                        backgroundColor: isSelected ? `${theme.primary}15` : 'transparent',
                      },
                    ]}
                  >
                    <Avatar
                      uri={item.avatar}
                      name={item.name}
                      size="md"
                      showStatus
                      status={item.isActive ? 'online' : 'offline'}
                    />
                    <View style={styles.staffInfo}>
                      <Text style={[styles.staffName, { color: theme.text }]}>
                        {item.name}
                      </Text>
                      <Text style={[styles.staffEmail, { color: theme.textTertiary }]}>
                        {item.email}
                      </Text>
                    </View>
                    <Badge label={badge.label} variant={badge.variant} size="sm" />
                    {isSelected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={22}
                        color={theme.primary}
                        style={{ marginLeft: 8 }}
                      />
                    )}
                  </Pressable>
                );
              }}
              style={styles.staffList}
            />
          </Animated.View>
        </Animated.View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 12,
    borderWidth: 2,
  },
  selectedUser: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  selectedInfo: {
    marginLeft: 10,
  },
  selectedName: {
    fontSize: 15,
    fontWeight: '600',
  },
  selectedRole: {
    fontSize: 12,
    textTransform: 'capitalize',
  },
  placeholder: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 15,
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalBackground: {
    flex: 1,
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  staffList: {
    paddingVertical: 8,
  },
  staffItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginHorizontal: 12,
    marginVertical: 4,
    borderRadius: 12,
  },
  staffInfo: {
    flex: 1,
    marginLeft: 12,
  },
  staffName: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  staffEmail: {
    fontSize: 13,
  },
});