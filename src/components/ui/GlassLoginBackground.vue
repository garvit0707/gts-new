<template>
  <div class="min-h-screen w-full flex items-center justify-center overflow-hidden relative 
           bg-gradientPrimary">
    <img src="https://pngimg.com/uploads/world_map/world_map_PNG28.png" alt="World Map"
      class="absolute top-[45%] w-[130vw] h-full object-contain z-[3]" />
    <div class="absolute top-[31%] left-1/2 -translate-x-1/2 w-[90%] h-[150%] rounded-full opacity-40 z-[1] 
             bg-[transparent_linear-gradient(to_bottom,rgba(255,255,255,0.2)_0%,rgba(255,255,255,0.1)_100%)]
             border-t-[4px] border-[rgba(255,255,255,1)]"></div>
    <div class="absolute top-[50%] left-1/2 -translate-x-1/2 w-[70%] h-[150%] rounded-full opacity-40 z-[1] 
             bg-[transparent_linear-gradient(to_bottom,rgba(255,255,255,0.2)_0%,rgba(255,255,255,0.1)_100%)]
             border-t-[4px] border-[rgba(255,255,255,1)]"></div>
    <div class="w-[90%] max-w-md p-[0px] rounded-3xl relative z-10 shadow-none !shadow-none">
      <slot></slot>
    </div>

  </div>
</template>

<script setup lang="ts"></script>

<style scoped></style>
