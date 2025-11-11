<template>
  <div>
    <h1 class="text-2xl font-bold p-4">Test Favorites Page</h1>
    <p class="p-4">This page is for testing the favorites functionality in the sidebar.</p>
    <div class="p-4">
      <p>Instructions:</p>
      <ol class="list-decimal list-inside space-y-2">
        <li>Click the menu toggle button (hamburger icon) to expand the sidebar</li>
        <li>Hover over any menu item to see the star icon appear</li>
        <li>Click the star to add the item to favorites</li>
        <li>Favorites will appear at the top of the menu with a golden background</li>
        <li>Click the X button next to "Favorites" to clear all favorites</li>
        <li>Collapse the sidebar to see favorite items marked with a star indicator</li>
      </ol>
    </div>
  </div>
</template>

<script setup>
// Define layout without auth middleware
definePageMeta({
  layout: 'dashboard'
})
</script>