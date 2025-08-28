#!/usr/bin/env python3
"""
SDLC Score Tracker and Calculator
Updates and tracks SDLC scores across all phases
"""

import json
import argparse
import os
from datetime import datetime
from pathlib import Path

class SDLCScorer:
    def __init__(self, project_path="."):
        self.project_path = Path(project_path)
        self.scores_file = self.project_path / "SDLC_SCORES.json"
        self.status_file = self.project_path / "PROJECT_STATUS.md"
        
    def load_scores(self):
        """Load current scores from JSON file"""
        if not self.scores_file.exists():
            print(f"❌ No SDLC_SCORES.json found in {self.project_path}")
            return None
            
        with open(self.scores_file, 'r') as f:
            return json.load(f)
    
    def save_scores(self, scores_data):
        """Save scores to JSON file"""
        with open(self.scores_file, 'w') as f:
            json.dump(scores_data, f, indent=2)
    
    def update_phase_score(self, phase, score, notes=""):
        """Update score for a specific phase"""
        scores_data = self.load_scores()
        if not scores_data:
            return False
            
        phase_mapping = {
            1: "phase_1_requirements",
            2: "phase_2_architecture", 
            3: "phase_3_development",
            4: "phase_4_testing",
            5: "phase_5_deployment",
            6: "phase_6_monitoring"
        }
        
        if phase not in phase_mapping:
            print(f"❌ Invalid phase number: {phase}")
            return False
            
        phase_key = phase_mapping[phase]
        old_score = scores_data['current_scores'][phase_key]
        scores_data['current_scores'][phase_key] = score
        
        # Recalculate overall score
        phase_scores = [
            scores_data['current_scores']['phase_1_requirements'],
            scores_data['current_scores']['phase_2_architecture'],
            scores_data['current_scores']['phase_3_development'],
            scores_data['current_scores']['phase_4_testing'],
            scores_data['current_scores']['phase_5_deployment'],
            scores_data['current_scores']['phase_6_monitoring']
        ]
        
        # Weighted average (you can adjust weights as needed)
        weights = [0.17, 0.15, 0.20, 0.18, 0.15, 0.15]  # Must sum to 1.0
        weighted_score = sum(score * weight for score, weight in zip(phase_scores, weights))
        scores_data['current_scores']['overall_score'] = int(weighted_score)
        
        # Add to history
        scores_data['history'].append({
            'date': datetime.now().isoformat(),
            'phase': f"phase_{phase}",
            'phase_name': phase_key.replace('_', ' ').title(),
            'old_score': old_score,
            'new_score': score,
            'overall_score': scores_data['current_scores']['overall_score'],
            'notes': notes
        })
        
        # Check milestones
        overall = scores_data['current_scores']['overall_score']
        for milestone_name, milestone_data in scores_data['milestones'].items():
            if overall >= milestone_data['target_score'] and not milestone_data['achieved']:
                milestone_data['achieved'] = True
                milestone_data['achieved_date'] = datetime.now().isoformat()
                print(f"🎉 Milestone achieved: {milestone_name.replace('_', ' ').title()}!")
        
        self.save_scores(scores_data)
        
        print(f"✅ Updated Phase {phase} score: {old_score} → {score}")
        print(f"📊 New overall score: {scores_data['current_scores']['overall_score']}/100")
        
        return True
    
    def display_scores(self):
        """Display current scores in a nice format"""
        scores_data = self.load_scores()
        if not scores_data:
            return
            
        print(f"\n📊 SDLC Scores for {scores_data['project_name']}")
        print("=" * 60)
        
        phases = [
            (1, "Requirements Analysis", "phase_1_requirements"),
            (2, "Design & Architecture", "phase_2_architecture"),
            (3, "Development/Implementation", "phase_3_development"),
            (4, "Testing & QA", "phase_4_testing"),
            (5, "Deployment & CI/CD", "phase_5_deployment"),
            (6, "Monitoring & Maintenance", "phase_6_monitoring")
        ]
        
        for phase_num, phase_name, phase_key in phases:
            current = scores_data['current_scores'][phase_key]
            target = scores_data['target_scores'][phase_key]
            
            # Status indicators
            if current >= target:
                status = "✅ Complete"
            elif current >= target * 0.8:
                status = "🔶 Nearly Done"
            elif current > 0:
                status = "🔄 In Progress"
            else:
                status = "⏳ Not Started"
            
            print(f"{phase_num}. {phase_name:<25} {current:>3}/100 (Target: {target}/100) {status}")
        
        overall = scores_data['current_scores']['overall_score']
        print(f"\nOverall Score: {overall}/100")
        
        # Milestone status
        print(f"\n🎯 Milestones:")
        for milestone_name, milestone_data in scores_data['milestones'].items():
            status = "✅ Achieved" if milestone_data['achieved'] else f"⏳ Target: {milestone_data['target_score']}/100"
            print(f"   {milestone_name.replace('_', ' ').title():<15} {status}")
    
    def show_history(self, limit=10):
        """Show recent score changes"""
        scores_data = self.load_scores()
        if not scores_data:
            return
            
        history = scores_data.get('history', [])
        if not history:
            print("📝 No score history available")
            return
            
        print(f"\n📝 Recent Score Changes (Last {min(limit, len(history))} entries)")
        print("=" * 80)
        
        for entry in reversed(history[-limit:]):
            date = datetime.fromisoformat(entry['date']).strftime('%Y-%m-%d %H:%M')
            phase_name = entry.get('phase_name', entry['phase'])
            old_score = entry.get('old_score', 0)
            new_score = entry.get('new_score', 0)
            change = f"{old_score}→{new_score}" if old_score != new_score else f"{new_score}"
            overall = entry.get('overall_score', 0)
            notes = entry.get('notes', '')
            
            print(f"{date} | {phase_name:<25} | {change:>7} | Overall: {overall:>3}/100")
            if notes:
                print(f"         Notes: {notes}")
    
    def generate_report(self):
        """Generate a comprehensive progress report"""
        scores_data = self.load_scores()
        if not scores_data:
            return
            
        report_path = self.project_path / f"SDLC_REPORT_{datetime.now().strftime('%Y%m%d')}.md"
        
        with open(report_path, 'w') as f:
            f.write(f"# SDLC Progress Report\n\n")
            f.write(f"**Project:** {scores_data['project_name']}\n")
            f.write(f"**Report Date:** {datetime.now().strftime('%Y-%m-%d %H:%M')}\n")
            f.write(f"**Framework Version:** {scores_data.get('framework_version', '2.0')}\n\n")
            
            f.write(f"## Current Scores\n\n")
            f.write(f"| Phase | Current | Target | Progress |\n")
            f.write(f"|-------|---------|--------|----------|\n")
            
            phases = [
                ("Requirements Analysis", "phase_1_requirements"),
                ("Design & Architecture", "phase_2_architecture"),
                ("Development/Implementation", "phase_3_development"),
                ("Testing & QA", "phase_4_testing"),
                ("Deployment & CI/CD", "phase_5_deployment"),
                ("Monitoring & Maintenance", "phase_6_monitoring")
            ]
            
            for phase_name, phase_key in phases:
                current = scores_data['current_scores'][phase_key]
                target = scores_data['target_scores'][phase_key]
                progress = f"{(current/target*100):.0f}%" if target > 0 else "0%"
                f.write(f"| {phase_name} | {current}/100 | {target}/100 | {progress} |\n")
            
            overall = scores_data['current_scores']['overall_score']
            f.write(f"| **Overall** | **{overall}/100** | **80/100** | **{(overall/80*100):.0f}%** |\n\n")
            
            # Milestones
            f.write(f"## Milestones\n\n")
            for milestone_name, milestone_data in scores_data['milestones'].items():
                status = "✅ Achieved" if milestone_data['achieved'] else "⏳ Pending"
                achieved_date = milestone_data.get('achieved_date', 'Not achieved')
                if milestone_data['achieved']:
                    achieved_date = datetime.fromisoformat(achieved_date).strftime('%Y-%m-%d')
                f.write(f"- **{milestone_name.replace('_', ' ').title()}:** {status}\n")
                f.write(f"  - Target Score: {milestone_data['target_score']}/100\n")
                f.write(f"  - Date: {achieved_date}\n\n")
            
            # Recommendations
            f.write(f"## Recommendations\n\n")
            
            if overall < 60:
                f.write(f"🔥 **Priority: Reach MVP Ready (60/100)**\n")
                f.write(f"- Focus on completing basic functionality\n")
                f.write(f"- Implement core security measures\n")
                f.write(f"- Set up basic testing framework\n\n")
            elif overall < 75:
                f.write(f"🎯 **Priority: Reach Beta Ready (75/100)**\n")
                f.write(f"- Enhance testing coverage\n")
                f.write(f"- Improve deployment pipeline\n")
                f.write(f"- Add monitoring and logging\n\n")
            elif overall < 90:
                f.write(f"🚀 **Priority: Production Ready (90/100)**\n")
                f.write(f"- Complete end-to-end testing\n")
                f.write(f"- Implement comprehensive monitoring\n")
                f.write(f"- Finalize documentation\n\n")
            else:
                f.write(f"🎉 **Congratulations! Production Ready**\n")
                f.write(f"- Your project meets high-quality standards\n")
                f.write(f"- Focus on continuous improvement\n")
                f.write(f"- Plan next iteration features\n\n")
        
        print(f"📋 Report generated: {report_path}")

def main():
    parser = argparse.ArgumentParser(description='SDLC Score Tracker')
    parser.add_argument('--project-path', default='.', help='Path to project directory')
    
    subparsers = parser.add_subparsers(dest='command', help='Available commands')
    
    # Update score command
    update_parser = subparsers.add_parser('update', help='Update phase score')
    update_parser.add_argument('--phase', type=int, choices=[1,2,3,4,5,6], required=True, help='Phase number (1-6)')
    update_parser.add_argument('--score', type=int, choices=range(0,101), required=True, help='Score (0-100)')
    update_parser.add_argument('--notes', default='', help='Optional notes about the change')
    
    # Display command
    subparsers.add_parser('show', help='Display current scores')
    
    # History command  
    history_parser = subparsers.add_parser('history', help='Show score history')
    history_parser.add_argument('--limit', type=int, default=10, help='Number of entries to show')
    
    # Report command
    subparsers.add_parser('report', help='Generate comprehensive report')
    
    args = parser.parse_args()
    
    scorer = SDLCScorer(args.project_path)
    
    if args.command == 'update':
        scorer.update_phase_score(args.phase, args.score, args.notes)
        scorer.display_scores()
    elif args.command == 'show':
        scorer.display_scores()
    elif args.command == 'history':
        scorer.show_history(args.limit)
    elif args.command == 'report':
        scorer.generate_report()
    else:
        parser.print_help()

if __name__ == '__main__':
    main()