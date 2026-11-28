import { Modal } from './Modal.js';

/** About and methods: data sources, method, limits, privacy. */
export default function AboutDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal id="about" open={open} onClose={onClose} title="About and methods">
      <div className="prose">
        <h3>What this is</h3>
        <p>
          Breath Budget estimates how much PM2.5 a household member inhales on a smoggy day, then
          ranks simple actions by the share of that daily amount each could avoid, with ranges. A
          language model only phrases the explanation: it never produces or receives a number.
        </p>
        <h3>Method</h3>
        <p>
          Indoor air follows a single-room mass balance after Nazaroff (2004). Commute and
          microenvironment ratios follow Goel et al. (2015, Delhi), breathing rates come from the US
          EPA Exposure Factors Handbook, mask effect is one minus total inward leakage (Cherrie et
          al. 2018), and the purifier field effect follows Ebrahimifakhar et al. (2024) within the
          range reviewed by Cheek et al. (2021). The ranking layer is our own composition of these
          published component models; no published model that ranks household actions this way was
          found.
        </p>
        <h3>Data</h3>
        <p>
          Air quality: modelled data from Open-Meteo.com (CC BY 4.0), based on the Copernicus
          Atmosphere Monitoring Service (CAMS) ENSEMBLE, about 45 km resolution; not station
          readings. Place search: Open-Meteo / GeoNames. Place name for your device location:
          BigDataCloud. CPCB AQI is computed here from CPCB breakpoints and is not an official CPCB
          reading. Non-commercial educational demo.
        </p>
        <h3>Limits</h3>
        <ul>
          <li>
            It is a simple model with wide ranges. Penetration, air exchange, activity mix,
            adherence and mask fit are assumptions, listed in Show the math.
          </li>
          <li>
            Breathing rates and time use are US-based proxies; Delhi-focused constants may not
            transfer to other cities.
          </li>
          <li>
            Where a result depends on invented smoke rates, only words are shown, never a
            percentage.
          </li>
          <li>Percentages are per action and overlap; they do not add up.</li>
          <li>This is not medical advice. Talk to a doctor about health concerns.</li>
        </ul>
        <h3>Privacy</h3>
        <p>
          Your profile stays in this browser. To write the explanation, the app sends your household
          categories and rounded air means to this site&apos;s server, which forwards only
          categories (no numbers, names or places) to Gemini. With no AI key the app works fully on
          built-in rules. Free-tier Gemini prompts may be reviewed by Google, so do not rely on the
          AI path for sensitive information.
        </p>
      </div>
    </Modal>
  );
}
