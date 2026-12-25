import java.io.*;
import java.util.*;

public class Optimal {
    static class Skiplist {
        static final int MAX_LVL = 12;
        static class Node {
            int val; Node[] fwd;
            Node(int v, int lvl) { val = v; fwd = new Node[lvl]; }
        }
        Node head = new Node(-1, MAX_LVL);
        int level = 1;
        long seed = 42;
        int randLvl() {
            int lvl = 1;
            while (lvl < MAX_LVL) {
                seed = (seed * 1103515245L + 12345L) & 0x7FFFFFFFL;
                if ((seed & 1L) == 0) break;
                lvl++;
            }
            return lvl;
        }
        boolean search(int target) {
            Node cur = head;
            for (int i = level - 1; i >= 0; i--)
                while (cur.fwd[i] != null && cur.fwd[i].val < target) cur = cur.fwd[i];
            cur = cur.fwd[0];
            return cur != null && cur.val == target;
        }
        void add(int num) {
            Node[] upd = new Node[MAX_LVL]; Arrays.fill(upd, head);
            Node cur = head;
            for (int i = level - 1; i >= 0; i--) {
                while (cur.fwd[i] != null && cur.fwd[i].val < num) cur = cur.fwd[i];
                upd[i] = cur;
            }
            int lvl = randLvl();
            if (lvl > level) level = lvl;
            Node node = new Node(num, lvl);
            for (int i = 0; i < lvl; i++) { node.fwd[i] = upd[i].fwd[i]; upd[i].fwd[i] = node; }
        }
        boolean erase(int num) {
            Node[] upd = new Node[MAX_LVL];
            Node cur = head;
            for (int i = level - 1; i >= 0; i--) {
                while (cur.fwd[i] != null && cur.fwd[i].val < num) cur = cur.fwd[i];
                upd[i] = cur;
            }
            Node target = cur.fwd[0];
            if (target == null || target.val != num) return false;
            for (int i = 0; i < level; i++) {
                if (upd[i].fwd[i] != target) break;
                upd[i].fwd[i] = target.fwd[i];
            }
            while (level > 1 && head.fwd[level - 1] == null) level--;
            return true;
        }
    }
    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }
    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] els = line.split("\\|", -1);
            String[] c = els[0].split(" ");
            Skiplist obj = new Skiplist();
            List<String> res = new ArrayList<>();
            for (int k = 1; k < els.length; k++) {
                String[] t = els[k].split(" ");
                switch (t[0]) {
                case "add": { obj.add(Integer.parseInt(t[1])); res.add("null"); break; }
                case "search": { res.add(String.valueOf(obj.search(Integer.parseInt(t[1])))); break; }
                case "erase": { res.add(String.valueOf(obj.erase(Integer.parseInt(t[1])))); break; }
                default: res.add("?");
                }
            }
            out.append(String.join("|", res)).append('\n');
        }
        System.out.print(out);
    }
}
