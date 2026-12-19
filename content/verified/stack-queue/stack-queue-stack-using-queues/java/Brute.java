import java.io.*;
import java.util.*;

public class Brute {
    static class MyStack {
        List<Integer> items = new ArrayList<>();

        void push(int x) { items.add(x); }

        int pop() { return items.isEmpty() ? -1 : items.remove(items.size() - 1); }

        int top() { return items.isEmpty() ? -1 : items.get(items.size() - 1); }

        boolean empty() { return items.isEmpty(); }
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
            MyStack obj = new MyStack();
            List<String> res = new ArrayList<>();
            for (int k = 1; k < els.length; k++) {
                String[] t = els[k].split(" ");
                switch (t[0]) {
                case "push": { obj.push(Integer.parseInt(t[1])); res.add("null"); break; }
                case "pop": { res.add(String.valueOf(obj.pop())); break; }
                case "top": { res.add(String.valueOf(obj.top())); break; }
                case "empty": { res.add(String.valueOf(obj.empty())); break; }
                default: res.add("?");
                }
            }
            out.append(String.join("|", res)).append('\n');
        }
        System.out.print(out);
    }
}
