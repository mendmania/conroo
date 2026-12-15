<template>
  <div class="harbor" aria-hidden="true">
    <svg viewBox="0 0 2172 724" fill="none">
      <!-- The trolley and its load align with the middle crane in the original artwork. -->
      <defs>
        <radialGradient id="beacon">
          <stop stop-color="#c7fffa" />
          <stop offset=".15" stop-color="#53fff2" />
          <stop offset="1" stop-color="#15dcee" stop-opacity="0" />
        </radialGradient>
      </defs>
      <g class="lights">
        <circle
          v-for="x in [831, 1110, 1389]"
          :key="x"
          :cx="x"
          cy="301"
          r="23"
          fill="url(#beacon)"
        />
      </g>
      <g class="lift">
        <rect x="1161" y="400" width="57" height="79" fill="#0d103c" />
        <g class="trolley">
          <rect x="1174" y="393" width="30" height="9" rx="2" fill="#428ad9" />
          <path class="cable" d="M1184 401v46m10-46v46" stroke="#51abed" stroke-width="2.5" />
          <g class="load">
            <path d="M1167 455l22-8 22 8" stroke="#40e3ed" stroke-width="3" />
            <path d="M1164 455h50" stroke="#68ffff" stroke-width="5" />
            <rect x="1162" y="458" width="54" height="21" rx="1" fill="#09cbd7" />
            <path
              d="M1167 459v19m8-19v19m8-19v19m8-19v19m8-19v19m8-19v19"
              stroke="#3695ca"
              stroke-width="3"
            />
          </g>
        </g>
      </g>
      <path
        class="reflection"
        d="M606 585h145m86 8h72m195-13h164m93 13h111"
        stroke="#6cfff6"
        stroke-linecap="round"
        stroke-width="3"
      />
    </svg>
  </div>
</template>

<style scoped>
.harbor {
  pointer-events: none;
  position: absolute;
  width: min(54%, var(--masthead-height) * 5.4);
  height: 100%;
  inset: auto auto 0 52%;
  transform: translateX(-50%);
  z-index: -1;
  overflow: hidden;
  mask-image: linear-gradient(90deg, transparent, #000 21%, #000 84%, transparent);
}

svg {
  width: 100%;
  position: absolute;
  top: 77%;
  transform: translateY(-77%);
  background: url('../assets/terminal.webp') center / contain no-repeat;
}

.cable {
  transform-origin: 1189px 401px;
}
.lights,
.reflection {
  opacity: 0;
}

@media (prefers-reduced-motion: no-preference) {
  .lights {
    animation: glow 2.2s ease-in-out 2;
  }
  .trolley {
    animation: shift 4.8s ease-in-out;
  }
  .cable {
    animation: wind 4.8s ease-in-out;
  }
  .load {
    animation: lift 4.8s ease-in-out;
  }
  .reflection {
    animation: shimmer 4.8s ease-in-out;
  }
}

@keyframes glow {
  45% {
    opacity: 0.8;
  }
}
@keyframes shimmer {
  45% {
    transform: translateX(95px);
    opacity: 0.7;
  }
  100% {
    transform: translateX(182px);
  }
}
@keyframes lift {
  0%,
  12% {
    transform: translateY(0);
  }
  34%,
  70% {
    transform: translateY(-36px);
  }
}
@keyframes wind {
  0%,
  12% {
    transform: scaleY(1);
  }
  34%,
  70% {
    transform: scaleY(0.2174);
  }
}
@keyframes shift {
  0%,
  32% {
    transform: translateX(55px);
  }
  72%,
  100% {
    transform: translateX(0);
  }
}

@media (max-width: 959.98px) {
  .harbor {
    inset: auto 0 0 auto;
    transform: none;
    width: 52%;
    height: 76%;
  }
  svg {
    width: 132%;
    top: 80%;
    transform: translate(-12.12%, -80%);
  }
}
@media (max-width: 599.98px) {
  .harbor {
    width: 49%;
    height: 65%;
    mask-image: linear-gradient(90deg, transparent, #000 24%, #000 91%, transparent);
  }
  svg {
    width: 156%;
    top: 74%;
    transform: translate(-15.8%, -74%);
  }
}
@media (min-width: 960px) and (max-width: 1160px) {
  .harbor {
    width: 46%;
    left: 54%;
  }
}
@media (max-width: 359.98px) {
  .harbor {
    width: 42%;
    height: 53%;
  }
}
</style>
