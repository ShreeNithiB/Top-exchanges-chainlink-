'use client'

import { motion } from 'framer-motion'
import { Github, ExternalLink } from 'lucide-react'
import ScrollReveal from '@/components/scroll-reveal'

export default function FooterSection() {
  return (
    <footer className="relative py-20 px-4 border-t border-border">
      <div className="max-w-7xl mx-auto">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            {/* Brand */}
            <div className="flex flex-col items-center md:items-start gap-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-primary"
                    aria-hidden="true"
                  >
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                </div>
                <span className="text-xl font-bold tracking-tight text-foreground">
                  VaultSentinel
                </span>
              </div>
              <p className="text-sm text-muted-foreground max-w-md text-center md:text-left leading-relaxed">
                On-Chain Transparency Engine for crypto exchange solvency monitoring.
                Powered by Chainlink CRE and decentralized oracle feeds.
              </p>
            </div>

            {/* Links */}
            <div className="flex items-center gap-6">
              <motion.a
                whileHover={{ scale: 1.05 }}
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <Github className="h-4 w-4" />
                GitHub
              </motion.a>
              <motion.a
                whileHover={{ scale: 1.05 }}
                href="https://chain.link"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
                Chainlink
              </motion.a>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="mt-12 pt-6 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs font-mono text-muted-foreground">
              Data sourced from CoinGecko API + Chainlink Price Feeds + On-Chain Wallet Verification
            </p>
            <p className="text-xs font-mono text-muted-foreground">
              Built with Chainlink CRE (Cross-Chain Runtime Environment)
            </p>
          </div>
        </ScrollReveal>
      </div>
    </footer>
  )
}
