import java.io.*;
import java.util.*;

public class Optimal {
    static class AllOne {
        static class Node {
            int count; LinkedHashSet<String> keys = new LinkedHashSet<>(); Node prev, next;
            Node(int c) { count = c; }
        }
        Node head = new Node(0), tail = new Node(0);
        Map<String, Node> map = new HashMap<>();
        AllOne() { head.next = tail; tail.prev = head; }
        Node insertAfter(Node node, int count) {
            Node n = new Node(count); n.prev = node; n.next = node.next;
            node.next.prev = n; node.next = n; return n;
        }
        void remove(Node node) { node.prev.next = node.next; node.next.prev = node.prev; }
        void inc(String key) {
            if (!map.containsKey(key)) {
                Node nxt = head.next;
                if (nxt == tail || nxt.count != 1) nxt = insertAfter(head, 1);
                nxt.keys.add(key); map.put(key, nxt); return;
            }
            Node cur = map.get(key), nxt = cur.next;
            if (nxt == tail || nxt.count != cur.count + 1) nxt = insertAfter(cur, cur.count + 1);
            cur.keys.remove(key); if (cur.keys.isEmpty()) remove(cur);
            nxt.keys.add(key); map.put(key, nxt);
        }
        void dec(String key) {
            if (!map.containsKey(key)) return;
            Node cur = map.get(key);
            if (cur.count == 1) {
                cur.keys.remove(key); map.remove(key); if (cur.keys.isEmpty()) remove(cur); return;
            }
            Node prv = cur.prev;
            if (prv == head || prv.count != cur.count - 1) prv = insertAfter(cur.prev, cur.count - 1);
            cur.keys.remove(key); if (cur.keys.isEmpty()) remove(cur);
            prv.keys.add(key); map.put(key, prv);
        }
        String getMaxKey() { return tail.prev == head ? "_" : tail.prev.keys.iterator().next(); }
        String getMinKey() { return head.next == tail ? "_" : head.next.keys.iterator().next(); }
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
            AllOne obj = new AllOne();
            List<String> res = new ArrayList<>();
            for (int k = 1; k < els.length; k++) {
                String[] t = els[k].split(" ");
                switch (t[0]) {
                case "inc": { obj.inc(t[1]); res.add("null"); break; }
                case "dec": { obj.dec(t[1]); res.add("null"); break; }
                case "getMaxKey": { res.add(obj.getMaxKey()); break; }
                case "getMinKey": { res.add(obj.getMinKey()); break; }
                default: res.add("?");
                }
            }
            out.append(String.join("|", res)).append('\n');
        }
        System.out.print(out);
    }
}
