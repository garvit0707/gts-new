<template>
  <v-card>
    <v-card-text class="pa-0">
      <v-container class="pa-0">
        <v-row class="ma-0">
          <v-col cols="6" sm="6" class="d-flex">
            <div class="d-flex flex-column ma-0 justify-center align-center flex-grow-1">
              <v-icon size="56" :color="color">{{ icon }}</v-icon>
            </div>
          </v-col>
          <v-col cols="6" sm="6" class="d-flex text-center py-3 white--text" :class="color">
            <div class="d-flex flex-column justify-center flex-grow-1">
              <div class="text-h5">{{ title }}</div>
              <span class="text-caption">{{ subTitle }}</span>
            </div>
          </v-col>
        </v-row>
      </v-container>
    </v-card-text>
  </v-card>    
</template>

<script setup lang="ts">
// Props
defineProps<{
  icon: string
  title: string
  subTitle: string
  color: string
}>()
</script>