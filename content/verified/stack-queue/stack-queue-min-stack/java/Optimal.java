import java.io.*;
import java.util.*;

public class Optimal {
    static class MinStack {
        ArrayList<Integer> s = new ArrayList<>();
        ArrayList<Integer> mins = new ArrayList<>();
        void push(int x) { s.add(x); mins.add(mins.isEmpty() ? x : Math.min(x, mins.get(mins.size() - 1))); }
        void pop() {
            if (!s.isEmpty()) { s.remove(s.size() - 1); mins.remove(mins.size() - 1); }
        }
        int top() { return s.isEmpty() ? -1 : s.get(s.size() - 1); }
        int getMin() { return mins.isEmpty() ? -1 : mins.get(mins.size() - 1); }
    }
    

    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] els = line.split("\\|", -1);
            String[] c = els[0].split(" ");
            MinStack obj = new MinStack();
            List<String> res = new ArrayList<>();
            for (int k = 1; k < els.length; k++) {
                String[] t = els[k].split(" ");
                switch (t[0]) {
                case "push": { obj.push(Integer.parseInt(t[1])); res.add("null"); break; }
                case "pop": { obj.pop(); res.add("null"); break; }
                case "top": { res.add(String.valueOf(obj.top())); break; }
                case "getMin": { res.add(String.valueOf(obj.getMin())); break; }
                default: res.add("?");
                }
            }
            out.append(String.join("|", res)).append('\n');
        }
        System.out.print(out);
    }
}
